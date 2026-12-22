import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { isUserOnline } from '../sockets/socketServer.js';
import { serializePublicUser } from '../utils/privacy.js';
import { areUsersFriends, getParticipantKey, isBlockedEitherWay } from '../utils/relations.js';

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
    hiddenFor: { $ne: req.user._id },
  })
    .sort({ lastMessageAt: -1 })
    .populate(
      'participants',
      'username displayName avatar bio department academicYear isEmailVerified role privacySettings'
    )
    .lean();

  // Compute unread counts per conversation in a single aggregation query (fast under load!)
  const convoIds = conversations.map((c) => c._id);
  const unreadAgg = await Message.aggregate([
    {
      $match: {
        conversationId: { $in: convoIds },
        senderId: { $ne: req.user._id },
        readAt: null,
        deletedFor: { $ne: req.user._id },
      },
    },
    { $group: { _id: '$conversationId', count: { $sum: 1 } } },
  ]);
  const unreadMap = new Map(unreadAgg.map((row) => [String(row._id), row.count]));

  const data = conversations
    .map((c) => {
      const other = c.participants.find((p) => String(p._id) !== String(req.user._id));
      if (!other) return null;
      const serializedOther = serializePublicUser(other, { isFriend: true });
      const showOnline = other.privacySettings?.showOnlineStatus !== false;
      return {
        id: String(c._id),
        participant: {
          ...serializedOther,
          isOnline: showOnline ? isUserOnline(other._id) : false,
        },
        lastMessagePreview: c.lastMessagePreview || '',
        lastMessageAt: c.lastMessageAt,
        unreadCount: unreadMap.get(String(c._id)) || 0,
      };
    })
    .filter(Boolean);

  res.json({ success: true, conversations: data });
});

export const createOrGetConversation = asyncHandler(async (req, res) => {
  const { participantId } = req.body;
  if (String(participantId) === String(req.user._id)) {
    throw new AppError('Cannot start a conversation with yourself.', 400, 'INVALID_ACTION');
  }

  const other = await User.findById(participantId).select(
    'username displayName avatar bio department academicYear isEmailVerified role privacySettings accountStatus'
  );
  if (!other || other.accountStatus === 'suspended') {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  if (await isBlockedEitherWay(req.user._id, other._id)) {
    throw new AppError('You cannot message this user.', 403, 'BLOCKED');
  }

  const isFriend = await areUsersFriends(req.user._id, other._id);
  if (!isFriend && !other.privacySettings?.allowMessagesFromNonFriends) {
    throw new AppError(
      'Only friends can message this user right now. Send a friend request first!',
      403,
      'FRIENDS_ONLY'
    );
  }

  const participantKey = getParticipantKey(req.user._id, other._id);
  let convo = await Conversation.findOne({ participantKey });
  if (!convo) {
    convo = await Conversation.create({
      participants: [req.user._id, other._id],
      participantKey,
    });
  } else if (convo.hiddenFor?.some((id) => String(id) === String(req.user._id))) {
    convo.hiddenFor = convo.hiddenFor.filter((id) => String(id) !== String(req.user._id));
    await convo.save();
  }

  res.json({
    success: true,
    conversation: {
      id: String(convo._id),
      participant: {
        ...serializePublicUser(other, { isFriend }),
        isOnline: other.privacySettings?.showOnlineStatus !== false ? isUserOnline(other._id) : false,
      },
      lastMessagePreview: convo.lastMessagePreview || '',
      lastMessageAt: convo.lastMessageAt,
      unreadCount: 0,
    },
  });
});

export const getMessages = asyncHandler(async (req, res) => {
  const convoId = req.params.id;
  const convo = await Conversation.findById(convoId).select('participants').lean();
  if (!convo || !convo.participants.some((p) => String(p) === String(req.user._id))) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 35));
  const before = req.query.before ? new Date(String(req.query.before)) : null;

  const filter = {
    conversationId: convo._id,
    deletedFor: { $ne: req.user._id },
  };
  if (before && !Number.isNaN(before.getTime())) {
    filter.createdAt = { $lt: before };
  }

  const rawMessages = await Message.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const messages = rawMessages.reverse().map((m) => ({
    id: String(m._id),
    conversationId: String(m.conversationId),
    senderId: String(m.senderId),
    content: m.isDeletedForAll ? 'This message was deleted' : m.content,
    isDeletedForAll: Boolean(m.isDeletedForAll),
    deliveredAt: m.deliveredAt,
    readAt: m.readAt,
    createdAt: m.createdAt,
  }));

  res.json({
    success: true,
    messages,
    hasMore: rawMessages.length === limit,
  });
});

export const sendMessageRest = asyncHandler(async (req, res) => {
  const convo = await Conversation.findById(req.params.id);
  if (!convo || !convo.participants.some((p) => String(p) === String(req.user._id))) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const recipientId = convo.participants.find((p) => String(p) !== String(req.user._id));
  if (await isBlockedEitherWay(req.user._id, recipientId)) {
    throw new AppError('Cannot message this user.', 403, 'BLOCKED');
  }

  const now = new Date();
  const recipientOnline = isUserOnline(recipientId);
  const msg = await Message.create({
    conversationId: convo._id,
    senderId: req.user._id,
    content: req.body.content,
    clientTempId: req.body.clientTempId || null,
    deliveredAt: recipientOnline ? now : null,
  });

  convo.lastMessageId = msg._id;
  convo.lastMessagePreview = req.body.content.slice(0, 80);
  convo.lastMessageAt = now;
  convo.hiddenFor = [];
  await convo.save();

  const serialized = {
    id: String(msg._id),
    conversationId: String(convo._id),
    senderId: String(req.user._id),
    content: msg.content,
    clientTempId: msg.clientTempId,
    deliveredAt: msg.deliveredAt,
    readAt: msg.readAt,
    createdAt: msg.createdAt,
  };

  const io = req.app.get('io');
  if (io) {
    io.to(`conversation:${String(convo._id)}`).emit('message:new', serialized);
    io.to(`user:${String(recipientId)}`).emit('conversation:updated', {
      conversationId: String(convo._id),
      lastMessage: serialized,
      sender: {
        id: String(req.user._id),
        username: req.user.username,
        displayName: req.user.displayName || req.user.username,
        avatar: req.user.avatar || '',
      },
    });
  }

  res.status(201).json({ success: true, message: serialized });
});

export const deleteConversationFromView = asyncHandler(async (req, res) => {
  const convo = await Conversation.findById(req.params.id);
  if (!convo || !convo.participants.some((p) => String(p) === String(req.user._id))) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }
  await Conversation.findByIdAndUpdate(convo._id, {
    $addToSet: { hiddenFor: req.user._id },
  });
  res.json({ success: true, message: 'Conversation hidden from your view.' });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const msg = await Message.findById(req.params.id);
  if (!msg) throw new AppError('Message not found.', 404, 'MESSAGE_NOT_FOUND');

  if (String(msg.senderId) === String(req.user._id)) {
    msg.isDeletedForAll = true;
    msg.content = 'This message was deleted';
    await msg.save();
  } else {
    await Message.findByIdAndUpdate(msg._id, { $addToSet: { deletedFor: req.user._id } });
  }
  res.json({ success: true, message: 'Message deleted.' });
});
