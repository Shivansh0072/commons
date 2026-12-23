import { z } from 'zod';
import { REPORT_REASONS, RESERVED_USERNAMES } from '../utils/constants.js';
import { isAllowedInstitutionalEmail } from '../utils/email.js';

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username must be at most 20 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
  .refine((u) => !RESERVED_USERNAMES.has(u.toLowerCase()), 'That username is reserved');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/[0-9]/, 'Password must include at least one number');

export const registerSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .refine((e) => isAllowedInstitutionalEmail(e), {
        message: 'Please use an official institutional email from one of the 31 NITs in India.',
      }),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const verifyEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Valid email required')
    .refine((e) => isAllowedInstitutionalEmail(e), {
      message: 'Only official student emails from the 31 NITs are allowed.',
    }),
  otp: z.string().trim().regex(/^\d{6}$/, 'Verification code must be 6 digits'),
});

export const resendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Valid email required')
    .refine((e) => isAllowedInstitutionalEmail(e), {
      message: 'Only official student emails from the 31 NITs are allowed.',
    }),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your institutional email or username'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Valid email required'),
});

export const resetPasswordSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Valid email required'),
    otp: z.string().trim().regex(/^\d{6}$/, 'Reset code must be 6 digits'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  username: usernameSchema.optional(),
  displayName: z.string().trim().max(40, 'Display name max 40 characters').optional(),
  avatar: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === '' || v.startsWith('https://') || v.startsWith('http://') || v.startsWith('preset:'),
      'Avatar must be a valid URL or preset'
    )
    .optional(),
  bio: z.string().trim().max(280, 'Bio max 280 characters').optional(),
  department: z.string().trim().max(80).optional(),
  academicYear: z.string().trim().max(40).optional(),
  pronouns: z.string().trim().max(30).optional(),
  interests: z
    .array(z.string().trim().min(1).max(24))
    .max(10, 'Choose up to 10 interests')
    .optional(),
  profileCompleted: z.boolean().optional(),
});

export const updatePrivacySchema = z.object({
  searchable: z.boolean().optional(),
  allowFriendRequests: z.boolean().optional(),
  allowNonFriendProfileView: z.boolean().optional(),
  allowMessagesFromNonFriends: z.boolean().optional(),
  showOnlineStatus: z.boolean().optional(),
  showActivity: z.boolean().optional(),
  showPronouns: z.boolean().optional(),
  showDepartment: z.boolean().optional(),
  showInstitute: z.boolean().optional(),
  showReadReceipts: z.boolean().optional(),
});

export const createPostSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  content: z.string().trim().min(5, 'Content must be at least 5 characters').max(5000),
  categoryId: z.string().trim().min(1, 'Please select a community category'),
  isAnonymous: z.boolean().optional().default(false),
});

export const updatePostSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  content: z.string().trim().min(5).max(5000).optional(),
});

export const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(2000),
  parentCommentId: z.string().trim().nullable().optional(),
  isAnonymous: z.boolean().optional().default(false),
});

export const updateCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

export const friendRequestSchema = z.object({
  receiverId: z.string().trim().min(1, 'Receiver ID required'),
});

export const friendLabelSchema = z.object({
  label: z.string().trim().max(30, 'Label max 30 characters'),
});

export const createConversationSchema = z.object({
  participantId: z.string().trim().min(1, 'Participant ID required'),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  clientTempId: z.string().trim().max(64).optional(),
});

export const createReportSchema = z.object({
  targetType: z.enum(['user', 'post', 'comment', 'message']),
  targetId: z.string().trim().min(1),
  reason: z.enum(REPORT_REASONS),
  description: z.string().trim().max(1000).optional().default(''),
});

export const updateReportSchema = z.object({
  status: z.enum(['pending', 'reviewing', 'resolved', 'dismissed', 'escalated']),
  resolutionNote: z.string().trim().max(500).optional().default(''),
});

export const moderateUserSchema = z.object({
  reason: z.string().trim().min(3, 'Please provide a reason').max(500),
  durationDays: z.coerce.number().int().min(1).max(365).optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['student', 'moderator', 'admin']),
});

export const createCommunitySchema = z.object({
  name: z.string().trim().min(2).max(50),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  description: z.string().trim().min(5).max(240),
  icon: z.string().trim().max(30).optional().default('Hash'),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #6366f1')
    .optional()
    .default('#6366f1'),
});

export const createPersonalRoomSchema = z.object({
  name: z.string().trim().min(2, 'Room name must be at least 2 characters').max(40),
  description: z.string().trim().max(200).optional().default(''),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .default('#0ea5e9'),
  inviteUserIds: z.array(z.string().trim().min(1)).max(20).optional().default([]),
});

export const inviteToRoomSchema = z.object({
  inviteeId: z.string().trim().min(1, 'Select a student to invite'),
});

export const voteRemoveRoomMemberSchema = z.object({
  targetUserId: z.string().trim().min(1, 'Target member ID required'),
  reason: z.string().trim().max(240).optional().default(''),
});
