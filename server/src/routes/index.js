import { Router } from 'express';
import * as authCtrl from '../controllers/authController.js';
import * as commentCtrl from '../controllers/commentController.js';
import * as communityCtrl from '../controllers/communityController.js';
import * as friendCtrl from '../controllers/friendController.js';
import * as msgCtrl from '../controllers/messageController.js';
import * as modCtrl from '../controllers/moderationController.js';
import * as notifCtrl from '../controllers/notificationController.js';
import * as postCtrl from '../controllers/postController.js';
import * as userCtrl from '../controllers/userController.js';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  requireVerifiedEmail,
} from '../middleware/auth.js';
import { authLimiter, contentLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import * as schemas from '../validators/schemas.js';

import { NIT_INSTITUTES } from '../utils/nitDirectory.js';

const router = Router();

// --- Supported NIT Institutes (Public Reference) ---
router.get('/institutes', (_req, res) => {
  res.json({
    success: true,
    institutes: NIT_INSTITUTES.map(({ code, name, slug, state, domains, color }) => ({
      code,
      name,
      slug,
      state,
      domains,
      color,
    })),
  });
});

// --- Auth ---
router.post('/auth/register', authLimiter, validateBody(schemas.registerSchema), authCtrl.register);
router.post('/auth/verify-email', authLimiter, validateBody(schemas.verifyEmailSchema), authCtrl.verifyEmail);
router.post('/auth/resend-otp', authLimiter, validateBody(schemas.resendOtpSchema), authCtrl.resendVerificationOtp);
router.post('/auth/login', authLimiter, validateBody(schemas.loginSchema), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.post('/auth/forgot-password', authLimiter, validateBody(schemas.forgotPasswordSchema), authCtrl.forgotPassword);
router.post('/auth/reset-password', authLimiter, validateBody(schemas.resetPasswordSchema), authCtrl.resetPassword);
router.get('/auth/me', requireAuth, authCtrl.getMe);

// --- Users & Profiles ---
router.get('/users/check-username', optionalAuth, userCtrl.checkUsernameAvailability);
router.get('/users/me', requireAuth, userCtrl.getMyPrivateProfile);
router.patch('/users/me', requireAuth, requireVerifiedEmail, validateBody(schemas.updateProfileSchema), userCtrl.updateMyProfile);
router.patch('/users/me/privacy', requireAuth, requireVerifiedEmail, validateBody(schemas.updatePrivacySchema), userCtrl.updatePrivacySettings);
router.get('/users/blocked', requireAuth, requireVerifiedEmail, userCtrl.getBlockedUsers);
router.get('/users/search', requireAuth, requireVerifiedEmail, userCtrl.searchUsers);
router.get('/users/suggestions', requireAuth, requireVerifiedEmail, userCtrl.getFriendSuggestions);
router.post('/users/:id/block', requireAuth, requireVerifiedEmail, userCtrl.blockUser);
router.delete('/users/:id/block', requireAuth, requireVerifiedEmail, userCtrl.unblockUser);
router.get('/users/:username', requireAuth, requireVerifiedEmail, userCtrl.getPublicProfileByUsername);

// --- Communities, Exclusive Campus Rooms & Personal Friend Rooms ---
router.get('/communities', optionalAuth, communityCtrl.getCommunities);
router.get('/communities/invites', requireAuth, requireVerifiedEmail, communityCtrl.getMyRoomInvites);
router.post('/communities/invites/:id/accept', requireAuth, requireVerifiedEmail, communityCtrl.acceptRoomInvite);
router.post('/communities/invites/:id/reject', requireAuth, requireVerifiedEmail, communityCtrl.rejectRoomInvite);
router.post('/communities/personal', requireAuth, requireVerifiedEmail, validateBody(schemas.createPersonalRoomSchema), communityCtrl.createPersonalRoom);
router.get('/communities/:slug', optionalAuth, communityCtrl.getCommunityBySlug);
router.post('/communities/:slug/invite', requireAuth, requireVerifiedEmail, validateBody(schemas.inviteToRoomSchema), communityCtrl.inviteToRoom);
router.post('/communities/:slug/vote-remove', requireAuth, requireVerifiedEmail, validateBody(schemas.voteRemoveRoomMemberSchema), communityCtrl.voteRemoveFromRoom);
router.delete('/communities/:slug/membership', requireAuth, requireVerifiedEmail, communityCtrl.leaveOrDeleteRoom);
router.post(
  '/communities',
  requireAuth,
  requireRole('admin'),
  validateBody(schemas.createCommunitySchema),
  communityCtrl.createCommunity
);

// --- Posts ---
router.get('/posts/trending', optionalAuth, postCtrl.getTrendingTopics);
router.get('/posts', requireAuth, requireVerifiedEmail, postCtrl.getFeed);
router.post('/posts', requireAuth, requireVerifiedEmail, contentLimiter, validateBody(schemas.createPostSchema), postCtrl.createPost);
router.get('/posts/:id', requireAuth, requireVerifiedEmail, postCtrl.getPostById);
router.patch('/posts/:id', requireAuth, requireVerifiedEmail, validateBody(schemas.updatePostSchema), postCtrl.updatePost);
router.delete('/posts/:id', requireAuth, requireVerifiedEmail, postCtrl.deletePost);
router.post('/posts/:id/vote', requireAuth, requireVerifiedEmail, validateBody(schemas.voteSchema), postCtrl.votePost);
router.post('/posts/:id/save', requireAuth, requireVerifiedEmail, postCtrl.toggleSavePost);

// --- Comments ---
router.get('/posts/:id/comments', requireAuth, requireVerifiedEmail, commentCtrl.getCommentsByPost);
router.post('/posts/:id/comments', requireAuth, requireVerifiedEmail, contentLimiter, validateBody(schemas.createCommentSchema), commentCtrl.createComment);
router.patch('/comments/:id', requireAuth, requireVerifiedEmail, validateBody(schemas.updateCommentSchema), commentCtrl.updateComment);
router.delete('/comments/:id', requireAuth, requireVerifiedEmail, commentCtrl.deleteComment);
router.post('/comments/:id/vote', requireAuth, requireVerifiedEmail, validateBody(schemas.voteSchema), commentCtrl.voteComment);

// --- Friends & Private Labels ---
router.post('/friends/requests', requireAuth, requireVerifiedEmail, validateBody(schemas.friendRequestSchema), friendCtrl.sendFriendRequest);
router.get('/friends/requests/incoming', requireAuth, requireVerifiedEmail, friendCtrl.getIncomingRequests);
router.get('/friends/requests/sent', requireAuth, requireVerifiedEmail, friendCtrl.getSentRequests);
router.post('/friends/requests/:id/accept', requireAuth, requireVerifiedEmail, friendCtrl.acceptFriendRequest);
router.post('/friends/requests/:id/reject', requireAuth, requireVerifiedEmail, friendCtrl.rejectFriendRequest);
router.delete('/friends/requests/:id', requireAuth, requireVerifiedEmail, friendCtrl.cancelFriendRequest);
router.get('/friends', requireAuth, requireVerifiedEmail, friendCtrl.getFriends);
router.delete('/friends/:id', requireAuth, requireVerifiedEmail, friendCtrl.removeFriend);
router.patch('/friends/:id/label', requireAuth, requireVerifiedEmail, validateBody(schemas.friendLabelSchema), friendCtrl.setFriendLabel);

// --- Messaging ---
router.get('/conversations', requireAuth, requireVerifiedEmail, msgCtrl.getConversations);
router.post('/conversations', requireAuth, requireVerifiedEmail, validateBody(schemas.createConversationSchema), msgCtrl.createOrGetConversation);
router.get('/conversations/:id/messages', requireAuth, requireVerifiedEmail, msgCtrl.getMessages);
router.post('/conversations/:id/messages', requireAuth, requireVerifiedEmail, contentLimiter, validateBody(schemas.sendMessageSchema), msgCtrl.sendMessageRest);
router.delete('/conversations/:id', requireAuth, requireVerifiedEmail, msgCtrl.deleteConversationFromView);
router.delete('/messages/:id', requireAuth, requireVerifiedEmail, msgCtrl.deleteMessage);

// --- Notifications ---
router.get('/notifications', requireAuth, requireVerifiedEmail, notifCtrl.getNotifications);
router.patch('/notifications/read-all', requireAuth, requireVerifiedEmail, notifCtrl.markAllRead);
router.patch('/notifications/:id/read', requireAuth, requireVerifiedEmail, notifCtrl.markOneRead);
router.delete('/notifications/:id', requireAuth, requireVerifiedEmail, notifCtrl.deleteNotification);

// --- Reporting & Moderation ---
router.post('/reports', requireAuth, requireVerifiedEmail, contentLimiter, validateBody(schemas.createReportSchema), modCtrl.createReport);
router.get('/moderation/reports', requireAuth, requireRole('moderator', 'admin'), modCtrl.getReports);
router.patch('/moderation/reports/:id', requireAuth, requireRole('moderator', 'admin'), validateBody(schemas.updateReportSchema), modCtrl.updateReport);
router.post('/moderation/posts/:id/remove', requireAuth, requireRole('moderator', 'admin'), modCtrl.removeReportedPost);
router.post('/moderation/users/:id/warn', requireAuth, requireRole('moderator', 'admin'), validateBody(schemas.moderateUserSchema), modCtrl.warnUser);
router.post('/moderation/users/:id/suspend', requireAuth, requireRole('moderator', 'admin'), validateBody(schemas.moderateUserSchema), modCtrl.suspendUser);
router.post('/moderation/users/:id/unsuspend', requireAuth, requireRole('moderator', 'admin'), modCtrl.unsuspendUser);
router.get('/moderation/logs', requireAuth, requireRole('moderator', 'admin'), modCtrl.getModerationLogs);

// --- Admin ---
router.get('/admin/overview', requireAuth, requireRole('admin'), modCtrl.getAdminOverview);
router.get('/admin/users', requireAuth, requireRole('admin'), modCtrl.listAdminUsers);
router.patch('/admin/users/:id/role', requireAuth, requireRole('admin'), validateBody(schemas.updateRoleSchema), modCtrl.updateUserRole);

export default router;
