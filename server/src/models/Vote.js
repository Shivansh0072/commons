import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['post', 'comment'], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    value: { type: Number, enum: [1, -1], required: true },
  },
  { timestamps: true }
);

// Guarantees a user can only have ONE active vote per post or comment (prevents duplicate voting!)
voteSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

export const Vote = mongoose.model('Vote', voteSchema);
