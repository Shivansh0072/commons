import { asyncHandler } from '../middleware/errorHandler.js';
import { Notification } from '../models/Notification.js';
import { parsePagination } from '../utils/relations.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 25, 50);

  const [notifications, unreadCount, total] = await Promise.all([
    Notification.find({ recipientId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('senderId', 'username displayName avatar')
      .lean(),
    Notification.countDocuments({ recipientId: req.user._id, isRead: false }),
    Notification.countDocuments({ recipientId: req.user._id }),
  ]);

  res.json({
    success: true,
    unreadCount,
    notifications: notifications.map((n) => ({
      id: String(n._id),
      type: n.type,
      message: n.message,
      isRead: n.isRead,
      referenceType: n.referenceType,
      referenceId: n.referenceId ? String(n.referenceId) : null,
      sender: n.isAnonymousSender
        ? { isAnonymous: true, username: null, displayName: 'Anonymous NITHian', avatar: '' }
        : n.senderId
          ? {
              isAnonymous: false,
              id: String(n.senderId._id),
              username: n.senderId.username,
              displayName: n.senderId.displayName || n.senderId.username,
              avatar: n.senderId.avatar || '',
            }
          : null,
      createdAt: n.createdAt,
    })),
    pagination: { page, limit, total, hasMore: skip + notifications.length < total },
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipientId: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );
  res.json({ success: true, message: 'All notifications marked as read.' });
});

export const markOneRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientId: req.user._id },
    { $set: { isRead: true } }
  );
  res.json({ success: true });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  await Notification.deleteOne({ _id: req.params.id, recipientId: req.user._id });
  res.json({ success: true });
});
