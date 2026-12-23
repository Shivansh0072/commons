import mongoose from 'mongoose';

const moderationLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: {
      type: String,
      enum: [
        'remove_post',
        'remove_comment',
        'warn_user',
        'suspend_user',
        'unsuspend_user',
        'update_role',
        'resolve_report',
        'create_community',
        'update_community',
        'room_vote_ban',
      ],
      required: true,
    },
    targetType: { type: String, required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

moderationLogSchema.index({ createdAt: -1 });
moderationLogSchema.index({ actorId: 1, createdAt: -1 });

export const ModerationLog = mongoose.model('ModerationLog', moderationLogSchema);
