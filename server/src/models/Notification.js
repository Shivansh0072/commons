import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'friend_request',
        'friend_accepted',
        'room_invite',
        'new_message',
        'comment_reply',
        'post_comment',
        'mention',
        'post_vote',
        'moderation_warning',
        'announcement',
      ],
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isAnonymousSender: {
      type: Boolean,
      default: false,
    },
    referenceType: {
      type: String,
      enum: ['post', 'comment', 'user', 'conversation', 'friend_request', 'room_invite', 'community', 'system'],
      default: 'system',
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    message: {
      type: String,
      required: true,
      maxlength: 240,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
