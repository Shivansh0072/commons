import { Friendship, normalizePair } from '../models/Friendship.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

export async function areUsersFriends(id1, id2) {
  const [userA, userB] = normalizePair(id1, id2);
  const exists = await Friendship.exists({ userA, userB });
  return Boolean(exists);
}

export async function isBlockedEitherWay(userId1, userId2) {
  const [u1, u2] = await Promise.all([
    User.findById(userId1).select('blockedUsers').lean(),
    User.findById(userId2).select('blockedUsers').lean(),
  ]);
  const s1 = new Set((u1?.blockedUsers || []).map(String));
  const s2 = new Set((u2?.blockedUsers || []).map(String));
  return s1.has(String(userId2)) || s2.has(String(userId1));
}

export function getParticipantKey(id1, id2) {
  const [a, b] = normalizePair(id1, id2);
  return `${a}:${b}`;
}

export function parsePagination(query, defaultLimit = 20, maxLimit = 50) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Creates a persistent notification in MongoDB and pushes it over Socket.IO
 * if the recipient is currently connected.
 */
export async function createNotification(app, payload) {
  const doc = await Notification.create({
    recipientId: payload.recipientId,
    type: payload.type,
    senderId: payload.isAnonymousSender ? null : payload.senderId || null,
    isAnonymousSender: Boolean(payload.isAnonymousSender),
    referenceType: payload.referenceType || 'system',
    referenceId: payload.referenceId || null,
    message: payload.message,
  });

  const populated = payload.isAnonymousSender
    ? {
        id: String(doc._id),
        type: doc.type,
        message: doc.message,
        isRead: false,
        referenceType: doc.referenceType,
        referenceId: doc.referenceId ? String(doc.referenceId) : null,
        sender: { isAnonymous: true, displayName: 'Anonymous NITHian', username: null, avatar: '' },
        createdAt: doc.createdAt,
      }
    : {
        id: String(doc._id),
        type: doc.type,
        message: doc.message,
        isRead: false,
        referenceType: doc.referenceType,
        referenceId: doc.referenceId ? String(doc.referenceId) : null,
        sender: payload.senderPreview || null,
        createdAt: doc.createdAt,
      };

  const io = app?.get?.('io');
  if (io) {
    io.to(`user:${String(payload.recipientId)}`).emit('notification:new', populated);
  }
  return doc;
}
