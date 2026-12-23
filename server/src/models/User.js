import mongoose from 'mongoose';

const privacySettingsSchema = new mongoose.Schema(
  {
    searchable: { type: Boolean, default: true },
    allowFriendRequests: { type: Boolean, default: true },
    allowNonFriendProfileView: { type: Boolean, default: true },
    allowMessagesFromNonFriends: { type: Boolean, default: false },
    showOnlineStatus: { type: Boolean, default: true },
    showActivity: { type: Boolean, default: true },
    showPronouns: { type: Boolean, default: true },
    showDepartment: { type: Boolean, default: true },
    showInstitute: { type: Boolean, default: true },
    showReadReceipts: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    // Private institutional identity (NEVER returned in public endpoints)
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // Excluded from queries by default for safety
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    verificationOtpHash: { type: String, select: false, default: null },
    verificationOtpExpires: { type: Date, select: false, default: null },
    resetOtpHash: { type: String, select: false, default: null },
    resetOtpExpires: { type: Date, select: false, default: null },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },

    // Verified NIT institute metadata (immutable, auto-derived from official email domain)
    instituteCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: 'NITH',
    },
    instituteName: {
      type: String,
      trim: true,
      default: 'NIT Hamirpur',
    },

    // Public pseudonymous identity
    username: {
      type: String,
      trim: true,
      default: null,
    },
    usernameLower: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    avatar: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 280,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    academicYear: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    pronouns: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    interests: {
      type: [String],
      default: [],
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },

    // Platform role & moderation state
    role: {
      type: String,
      enum: ['student', 'moderator', 'admin'],
      default: 'student',
    },
    accountStatus: {
      type: String,
      enum: ['active', 'warned', 'suspended'],
      default: 'active',
    },
    warningCount: { type: Number, default: 0 },
    suspensionReason: { type: String, default: '' },
    suspendedUntil: { type: Date, default: null },

    // Privacy & personal lists
    privacySettings: {
      type: privacySettingsSchema,
      default: () => ({}),
    },
    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    customFriendLabels: {
      type: [String],
      default: [],
    },
    lastSeenAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Case-insensitive unique username (sparse so newly registered un-onboarded accounts can have null)
userSchema.index({ usernameLower: 1 }, { unique: true, sparse: true });
userSchema.index({ 'privacySettings.searchable': 1, accountStatus: 1 });
userSchema.index({ interests: 1 });
userSchema.index({ role: 1 });
userSchema.index({ instituteCode: 1 });

export const User = mongoose.model('User', userSchema);
