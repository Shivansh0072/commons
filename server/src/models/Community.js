import mongoose from 'mongoose';

const communitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 240 },
    icon: { type: String, default: 'Hash' },
    color: { type: String, default: '#6366f1' },
    postsCount: { type: Number, default: 0 },
    // 'common' = open to all verified NITs; 'campus' = exclusive to allowedInstituteCode
    scope: {
      type: String,
      enum: ['common', 'campus'],
      default: 'common',
    },
    allowedInstituteCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

communitySchema.index({ isActive: 1, scope: 1, postsCount: -1 });
communitySchema.index({ allowedInstituteCode: 1 });

export const Community = mongoose.model('Community', communitySchema);
