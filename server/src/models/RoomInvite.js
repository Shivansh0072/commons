import mongoose from 'mongoose';

const roomInviteSchema = new mongoose.Schema(
  {
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      required: true,
    },
    inviterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    inviteeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate pending invites to the same room & user
roomInviteSchema.index(
  { communityId: 1, inviteeId: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);
roomInviteSchema.index({ inviteeId: 1, status: 1, createdAt: -1 });

export const RoomInvite = mongoose.model('RoomInvite', roomInviteSchema);
