import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    // Always stored internally for accountability & moderation, stripped in API when isAnonymous=true
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 5000,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      required: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    upvotes: { type: Number, default: 0, min: 0 },
    downvotes: { type: Number, default: 0, min: 0 },
    score: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
    lastActivityAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['active', 'removed', 'deleted'],
      default: 'active',
    },
    removedReason: { type: String, default: '' },
  },
  { timestamps: true }
);

// Hot feed indexes for fast pagination even under heavy concurrent reads
postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ status: 1, score: -1, createdAt: -1 });
postSchema.index({ status: 1, lastActivityAt: -1 });
postSchema.index({ categoryId: 1, status: 1, createdAt: -1 });
postSchema.index({ authorId: 1, status: 1, createdAt: -1 });
postSchema.index({ title: 'text', content: 'text' });

export const Post = mongoose.model('Post', postSchema);
