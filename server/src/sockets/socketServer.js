import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { getCookieName, verifyToken } from '../utils/jwt.js';
import { isBlockedEitherWay } from '../utils/relations.js';

// In-memory presence map: userId -> Set<socketId>
// Supports multiple open browser tabs per student cleanly!
// Note: If scaling past ~1000+ users across multiple server instances, swap this
// with `@socket.io/redis-adapter` + Redis presence store.
const onlineUsers = new Map();

function parseCookieHeader(cookieHeader = '') {
  const cookies = {};
  cookieHeader.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    cookies[key] = val;
  });
  return cookies;
}

export function isUserOnline(userId) {
  return onlineUsers.has(String(userId));
}

export function getOnlineUserIds() {
  return Array.from(onlineUsers.keys());
}

export function getActiveSocketCount(io) {
  return io?.engine?.clientsCount ?? 0;
}

export function initSocketServer(httpServer, app) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.allowedOrigins,
      credentials: true,
    },
    pingTimeout: 20000,
    pingInterval: 25000,
    maxHttpBufferSize: 1e5, // 100 KB limit for text chat payloads
  });

  // Authenticate every WebSocket connection using the exact same session JWT
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookieHeader(socket.handshake.headers.cookie);
      const token =
        cookies[getCookieName()] ||
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.slice(7)
          : null);

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const payload = verifyToken(token);
      if (!payload?.sub) {
        return next(new Error('Invalid or expired session'));
      }

      const user = await User.findById(payload.sub)
        .select('username displayName avatar role accountStatus privacySettings')
        .lean();

      if (!user || user.accountStatus === 'suspended') {
        return next(new Error('Account unavailable'));
      }

      socket.user = {
        id: String(user._id),
        username: user.username,
        displayName: user.displayName || user.username,
        avatar: user.avatar || '',
        showOnlineStatus: user.privacySettings?.showOnlineStatus !== false,
        showReadReceipts: user.privacySettings?.showReadReceipts !== false,
      };
      next();
    } catch {
      next(new Error('Socket authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;

    // Personal room for notifications, friend events, and incoming message alerts
    socket.join(`user:${userId}`);

    // Track multi-tab presence
    const wasOffline = !onlineUsers.has(userId);
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);

    if (wasOffline && socket.user.showOnlineStatus) {
      socket.broadcast.emit('user:online', { userId });
    }

    // Send current visible online user list to the newly connected client
    socket.emit('presence:snapshot', { onlineUserIds: getOnlineUserIds() });

    // Simple per-socket rate limiter (max 12 messages per 5 seconds)
    const msgTimestamps = [];
    function checkSocketRateLimit() {
      const now = Date.now();
      while (msgTimestamps.length && now - msgTimestamps[0] > 5000) {
        msgTimestamps.shift();
      }
      if (msgTimestamps.length >= 12) {
        return false;
      }
      msgTimestamps.push(now);
      return true;
    }

    // Join a specific conversation room ONLY after verifying membership on the server
    socket.on('conversation:join', async (conversationId, ack) => {
      try {
        const convo = await Conversation.findById(conversationId).select('participants').lean();
        const isMember = convo?.participants?.some((p) => String(p) === userId);
        if (!isMember) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Forbidden' });
          return;
        }
        socket.join(`conversation:${conversationId}`);
        if (typeof ack === 'function') ack({ ok: true });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, error: 'Invalid conversation' });
      }
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    // Real-time message send:
    // 1. Validate & rate limit
    // 2. Verify conversation membership & block status
    // 3. Persist message to MongoDB BEFORE confirming delivery
    // 4. Broadcast to conversation room + recipient personal room
    socket.on('message:send', async (payload, ack) => {
      try {
        if (!checkSocketRateLimit()) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Sending too fast. Slow down.' });
          return;
        }

        const { conversationId, content, clientTempId } = payload || {};
        const trimmed = typeof content === 'string' ? content.trim() : '';
        if (!conversationId || !trimmed || trimmed.length > 2000) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Invalid message content.' });
          return;
        }

        const convo = await Conversation.findById(conversationId);
        if (!convo || !convo.participants.some((p) => String(p) === userId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Not a member of this conversation.' });
          return;
        }

        const recipientId = convo.participants.find((p) => String(p) !== userId);
        if (await isBlockedEitherWay(userId, recipientId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'You cannot send messages to this user.' });
          return;
        }

        const recipientOnline = isUserOnline(recipientId);
        const now = new Date();

        const message = await Message.create({
          conversationId: convo._id,
          senderId: userId, // Always derived from authenticated socket, NEVER trusted from client
          content: trimmed,
          messageType: 'text',
          clientTempId: clientTempId || null,
          deliveredAt: recipientOnline ? now : null,
        });

        convo.lastMessageId = message._id;
        convo.lastMessagePreview = trimmed.slice(0, 80);
        convo.lastMessageAt = now;
        convo.hiddenFor = []; // Re-surface conversation if previously hidden by either user
        await convo.save();

        const serialized = {
          id: String(message._id),
          conversationId: String(convo._id),
          senderId: userId,
          content: message.content,
          clientTempId: message.clientTempId,
          deliveredAt: message.deliveredAt,
          readAt: message.readAt,
          createdAt: message.createdAt,
        };

        io.to(`conversation:${conversationId}`).emit('message:new', serialized);
        io.to(`user:${String(recipientId)}`).emit('conversation:updated', {
          conversationId: String(convo._id),
          lastMessage: serialized,
          sender: {
            id: userId,
            username: socket.user.username,
            displayName: socket.user.displayName,
            avatar: socket.user.avatar,
          },
        });

        if (recipientOnline) {
          socket.emit('message:delivered', {
            conversationId: String(convo._id),
            messageId: String(message._id),
            deliveredAt: now,
          });
        }

        if (typeof ack === 'function') ack({ ok: true, message: serialized });
      } catch (err) {
        console.error('[Socket] message:send error:', err.message);
        if (typeof ack === 'function') ack({ ok: false, error: 'Failed to send message.' });
      }
    });

    // Typing indicators
    socket.on('typing:start', async ({ conversationId }) => {
      if (!conversationId) return;
      const isInRoom = socket.rooms.has(`conversation:${conversationId}`);
      if (!isInRoom) return;
      socket.to(`conversation:${conversationId}`).emit('typing:update', {
        conversationId,
        userId,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('typing:update', {
        conversationId,
        userId,
        isTyping: false,
      });
    });

    // Read receipts (respects sender/viewer privacy preference)
    socket.on('message:read', async ({ conversationId }) => {
      try {
        if (!conversationId) return;
        const convo = await Conversation.findById(conversationId).select('participants').lean();
        if (!convo || !convo.participants.some((p) => String(p) === userId)) return;

        const now = new Date();
        await Message.updateMany(
          { conversationId, senderId: { $ne: userId }, readAt: null },
          { $set: { readAt: now, deliveredAt: now } }
        );

        if (socket.user.showReadReceipts) {
          socket.to(`conversation:${conversationId}`).emit('message:read', {
            conversationId,
            readerId: userId,
            readAt: now,
          });
        }
      } catch (err) {
        console.error('[Socket] message:read error:', err.message);
      }
    });

    socket.on('disconnect', async () => {
      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);
          User.findByIdAndUpdate(userId, { lastSeenAt: new Date() }).catch(() => {});
          if (socket.user.showOnlineStatus) {
            io.emit('user:offline', { userId });
          }
        }
      }
    });
  });

  app.set('io', io);
  return io;
}
