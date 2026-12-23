import mongoose from 'mongoose';

const communitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 240 },
    icon: { type: String, default: 'Hash' },
    color: { type: String, default: '#6366f1' },
    postsCount: { type: Number, default: 0 },
    // 'common' = open to all 31 NITs
    // 'campus' = exclusive to allowedInstituteCode + invited guest `members`
    // 'personal' = private friend room visible only to `ownerId` + `members`
    scope: {
      type: String,
      enum: ['common', 'campus', 'personal'],
      default: 'common',
    },
    allowedInstituteCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Invited guest members (for 'campus' guest access) or squad members (for 'personal' rooms)
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    // Temporary room bans triggered by >=20% member vote-to-remove (default 3 days)
    bannedMembers: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          bannedUntil: { type: Date, required: true },
          reason: { type: String, default: 'Removed by community vote (>=20%)' },
          votesCount: { type: Number, default: 0 },
          _id: false,
        },
      ],
      default: [],
    },
    maxMembers: {
      type: Number,
      default: 25,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

communitySchema.index({ isActive: 1, scope: 1, postsCount: -1 });
communitySchema.index({ allowedInstituteCode: 1 });
communitySchema.index({ members: 1 });
communitySchema.index({ ownerId: 1 });

export const Community = mongoose.model('Community', communitySchema);
