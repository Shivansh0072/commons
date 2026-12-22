import mongoose from 'mongoose';

const friendshipSchema = new mongoose.Schema(
  {
    // Normalized pair: always store the smaller ObjectId string in userA and larger in userB
    // so (A, B) and (B, A) can never create duplicate friendship documents.
    userA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userB: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

friendshipSchema.index({ userA: 1, userB: 1 }, { unique: true });
friendshipSchema.index({ userB: 1 });

export function normalizePair(id1, id2) {
  const a = String(id1);
  const b = String(id2);
  return a < b ? [a, b] : [b, a];
}

export const Friendship = mongoose.model('Friendship', friendshipSchema);
