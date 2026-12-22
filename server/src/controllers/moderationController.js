import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Comment } from '../models/Comment.js';
import { Community } from '../models/Community.js';
import { ModerationLog } from '../models/ModerationLog.js';
import { Post } from '../models/Post.js';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { createNotification, parsePagination } from '../utils/relations.js';

export const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason, description } = req.body;

  const report = await Report.create({
    reporterId: req.user._id,
    targetType,
    targetId,
    reason,
    description,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Report submitted. Our moderation team will review it promptly.',
    reportId: String(report._id),
  });
});

export const getReports = asyncHandler(async (req, res) => {
  const status = String(req.query.status || '').trim();
  const { page, limit, skip } = parsePagination(req.query, 20, 50);

  const filter = status && status !== 'all' ? { status } : {};

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reporterId', 'username displayName role')
      .populate('assignedModeratorId', 'username displayName')
      .lean(),
    Report.countDocuments(filter),
  ]);

  // Attach target preview for moderator context
  const hydrated = await Promise.all(
    reports.map(async (r) => {
      let targetPreview = null;
      if (r.targetType === 'post') {
        const p = await Post.findById(r.targetId)
          .select('title content isAnonymous status authorId')
          .populate('authorId', 'username accountStatus warningCount')
          .lean();
        if (p) {
          targetPreview = {
            title: p.title,
            content: p.content.slice(0, 260),
            status: p.status,
            isAnonymous: p.isAnonymous,
            authorUsername: p.authorId?.username || 'unknown',
            authorId: p.authorId ? String(p.authorId._id) : null,
          };
        }
      } else if (r.targetType === 'comment') {
        const c = await Comment.findById(r.targetId)
          .select('content isAnonymous status authorId postId')
          .populate('authorId', 'username accountStatus warningCount')
          .lean();
        if (c) {
          targetPreview = {
            content: c.content.slice(0, 260),
            status: c.status,
            isAnonymous: c.isAnonymous,
            postId: String(c.postId),
            authorUsername: c.authorId?.username || 'unknown',
            authorId: c.authorId ? String(c.authorId._id) : null,
          };
        }
      } else if (r.targetType === 'user') {
        const u = await User.findById(r.targetId)
          .select('username displayName bio accountStatus warningCount')
          .lean();
        if (u) {
          targetPreview = {
            username: u.username,
            displayName: u.displayName,
            bio: u.bio,
            accountStatus: u.accountStatus,
            warningCount: u.warningCount,
            authorId: String(u._id),
          };
        }
      }

      return {
        id: String(r._id),
        reporter: r.reporterId
          ? { id: String(r.reporterId._id), username: r.reporterId.username }
          : null,
        targetType: r.targetType,
        targetId: String(r.targetId),
        targetPreview,
        reason: r.reason,
        description: r.description,
        status: r.status,
        resolutionNote: r.resolutionNote,
        resolvedAt: r.resolvedAt,
        createdAt: r.createdAt,
      };
    })
  );

  res.json({
    success: true,
    reports: hydrated,
    pagination: { page, limit, total, hasMore: skip + reports.length < total },
  });
});

export const updateReport = asyncHandler(async (req, res) => {
  const { status, resolutionNote } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) throw new AppError('Report not found.', 404, 'REPORT_NOT_FOUND');

  report.status = status;
  report.resolutionNote = resolutionNote || report.resolutionNote;
  report.assignedModeratorId = req.user._id;
  if (status === 'resolved' || status === 'dismissed') {
    report.resolvedAt = new Date();
  }
  await report.save();

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'resolve_report',
    targetType: 'report',
    targetId: report._id,
    reason: resolutionNote || `Marked report as ${status}`,
  });

  res.json({ success: true, message: `Report marked as ${status}.` });
});

export const removeReportedPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  post.status = 'removed';
  post.removedReason = req.body.reason || 'Policy violation';
  await post.save();
  await Community.findByIdAndUpdate(post.categoryId, { $inc: { postsCount: -1 } });

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'remove_post',
    targetType: 'post',
    targetId: post._id,
    reason: post.removedReason,
  });

  res.json({ success: true, message: 'Post removed and logged.' });
});

export const warnUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  user.warningCount = (user.warningCount || 0) + 1;
  if (user.accountStatus === 'active') user.accountStatus = 'warned';
  await user.save();

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'warn_user',
    targetType: 'user',
    targetId: user._id,
    reason: req.body.reason,
  });

  await createNotification(req.app, {
    recipientId: user._id,
    type: 'moderation_warning',
    referenceType: 'system',
    message: `Moderator warning: ${req.body.reason}`,
  });

  res.json({ success: true, message: 'Warning issued and logged.' });
});

export const suspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  if (user.role === 'admin' && req.user.role !== 'admin') {
    throw new AppError('Cannot suspend an administrator.', 403, 'FORBIDDEN');
  }

  const days = req.body.durationDays || 7;
  user.accountStatus = 'suspended';
  user.suspensionReason = req.body.reason;
  user.suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await user.save();

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'suspend_user',
    targetType: 'user',
    targetId: user._id,
    reason: req.body.reason,
    metadata: { durationDays: days },
  });

  res.json({ success: true, message: `User suspended for ${days} day(s).` });
});

export const unsuspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  user.accountStatus = 'active';
  user.suspensionReason = '';
  user.suspendedUntil = null;
  await user.save();

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'unsuspend_user',
    targetType: 'user',
    targetId: user._id,
    reason: req.body.reason || 'Suspension lifted',
  });

  res.json({ success: true, message: 'Suspension lifted.' });
});

export const getModerationLogs = asyncHandler(async (req, res) => {
  const logs = await ModerationLog.find()
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('actorId', 'username role')
    .lean();

  res.json({
    success: true,
    logs: logs.map((l) => ({
      id: String(l._id),
      actor: l.actorId ? { username: l.actorId.username, role: l.actorId.role } : null,
      action: l.action,
      targetType: l.targetType,
      targetId: String(l.targetId),
      reason: l.reason,
      createdAt: l.createdAt,
    })),
  });
});

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [totalUsers, verifiedUsers, totalPosts, totalComments, pendingReports, communitiesCount] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isEmailVerified: true }),
      Post.countDocuments({ status: 'active' }),
      Comment.countDocuments({ status: 'active' }),
      Report.countDocuments({ status: 'pending' }),
      Community.countDocuments({ isActive: true }),
    ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      verifiedUsers,
      totalPosts,
      totalComments,
      pendingReports,
      communitiesCount,
    },
  });
});

export const listAdminUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const filter = {};
  if (q) {
    const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ usernameLower: safeRegex }, { email: safeRegex }];
  }
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .select('username displayName email role accountStatus warningCount isEmailVerified createdAt')
    .lean();

  res.json({
    success: true,
    users: users.map((u) => ({
      id: String(u._id),
      username: u.username || '(unboarded)',
      displayName: u.displayName || '',
      email: u.email,
      role: u.role,
      accountStatus: u.accountStatus,
      warningCount: u.warningCount || 0,
      isEmailVerified: u.isEmailVerified,
      createdAt: u.createdAt,
    })),
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const previousRole = user.role;
  user.role = req.body.role;
  await user.save();

  await ModerationLog.create({
    actorId: req.user._id,
    action: 'update_role',
    targetType: 'user',
    targetId: user._id,
    reason: `Changed role from ${previousRole} to ${req.body.role}`,
  });

  res.json({ success: true, message: `Updated role to ${req.body.role}.` });
});
