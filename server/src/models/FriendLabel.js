import mongoose from 'mongoose';

// Private personal labels (e.g. "Bestie", "Close Friends", custom labels).
// Only `ownerId` can see or edit the label assigned to `friendId`.
const friendLabelSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    friendId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, required: true, trim: true, maxlength: 30 },
  },
  { timestamps: true }
);

friendLabelSchema.index({ ownerId: 1, friendId: 1 }, { unique: true });
friendLabelSchema.index({ ownerId: 1, label: 1 });

export const FriendLabel = mongoose.model('FriendLabel', friendLabelSchema);
