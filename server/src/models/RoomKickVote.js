import mongoose from 'mongoose';

/**
 * Tracks individual member votes to report & remove a disruptive member from a room.
 * Unique composite index guarantees one vote per voter per target per room.
 */
const roomKickVoteSchema = new mongoose.Schema(
  {
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      required: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    voterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 240,
      default: 'Disruptive behavior',
    },
  },
  { timestamps: true }
);

roomKickVoteSchema.index(
  { communityId: 1, targetUserId: 1, voterId: 1 },
  { unique: true }
);
roomKickVoteSchema.index({ communityId: 1, targetUserId: 1 });

export const RoomKickVote = mongoose.model('RoomKickVote', roomKickVoteSchema);
