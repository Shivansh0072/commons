import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { Vote } from '../models/Vote.js';
import { MAX_COMMENT_DEPTH } from '../utils/constants.js';
import { serializeComment } from '../utils/privacy.js';
import { createNotification } from '../utils/relations.js';

export const getCommentsByPost = asyncHandler(async (req, res) => {
  const postId = req.params.id;
  const post = await Post.findOne({ _id: postId, status: 'active' })
    .populate('categoryId', 'scope allowedInstituteCode')
    .lean();
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  if (
    post.categoryId?.scope === 'campus' &&
    post.categoryId.allowedInstituteCode !== req.user.instituteCode
  ) {
    throw new AppError('Private campus room access required.', 403, 'CAMPUS_ONLY');
  }

  const rawComments = await Comment.find({ postId })
    .sort({ createdAt: 1 })
    .limit(250)
    .populate('authorId', 'username displayName avatar isEmailVerified')
    .lean();

  const commentIds = rawComments.map((c) => c._id);
  const votes = await Vote.find({
    userId: req.user._id,
    targetType: 'comment',
    targetId: { $in: commentIds },
  }).lean();
  const voteMap = new Map(votes.map((v) => [String(v.targetId), v.value]));

  const serialized = rawComments.map((c) =>
    serializeComment(c, {
      currentUserId: req.user._id,
      userVote: voteMap.get(String(c._id)) || 0,
    })
  );

  // Build nested tree cleanly on the server
  const nodeMap = new Map();
  const roots = [];
  serialized.forEach((c) => nodeMap.set(c.id, { ...c, replies: [] }));
  serialized.forEach((c) => {
    const node = nodeMap.get(c.id);
    if (c.parentCommentId && nodeMap.has(c.parentCommentId)) {
      nodeMap.get(c.parentCommentId).replies.push(node);
    } else {
      roots.push(node);
    }
  });

  res.json({ success: true, comments: roots, totalCount: serialized.length });
});

export const createComment = asyncHandler(async (req, res) => {
  const postId = req.params.id;
  const { content, parentCommentId, isAnonymous } = req.body;

  const post = await Post.findOne({ _id: postId, status: 'active' }).populate(
    'categoryId',
    'scope allowedInstituteCode'
  );
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  if (
    post.categoryId?.scope === 'campus' &&
    post.categoryId.allowedInstituteCode !== req.user.instituteCode
  ) {
    throw new AppError('Only students of this NIT can comment in this private room.', 403, 'CAMPUS_ONLY');
  }

  let depth = 0;
  let parentComment = null;
  if (parentCommentId) {
    parentComment = await Comment.findOne({ _id: parentCommentId, postId });
    if (!parentComment) {
      throw new AppError('Parent comment not found.', 404, 'COMMENT_NOT_FOUND');
    }
    depth = Math.min(MAX_COMMENT_DEPTH, (parentComment.depth || 0) + 1);
  }

  const comment = await Comment.create({
    postId: post._id,
    authorId: req.user._id,
    parentCommentId: parentComment ? parentComment._id : null,
    depth,
    content,
    isAnonymous: Boolean(isAnonymous),
  });

  post.commentsCount = (post.commentsCount || 0) + 1;
  post.lastActivityAt = new Date();
  await post.save();

  // Notify post author or parent comment author (respecting anonymous sender!)
  const senderLabel = isAnonymous ? 'Anonymous NITian' : `@${req.user.username}`;
  const senderPreview = isAnonymous
    ? null
    : {
        id: String(req.user._id),
        username: req.user.username,
        displayName: req.user.displayName || req.user.username,
        avatar: req.user.avatar || '',
      };

  if (parentComment && String(parentComment.authorId) !== String(req.user._id)) {
    await createNotification(req.app, {
      recipientId: parentComment.authorId,
      type: 'comment_reply',
      senderId: req.user._id,
      isAnonymousSender: Boolean(isAnonymous),
      senderPreview,
      referenceType: 'post',
      referenceId: post._id,
      message: `${senderLabel} replied to your comment on "${post.title.slice(0, 50)}"`,
    });
  } else if (String(post.authorId) !== String(req.user._id)) {
    await createNotification(req.app, {
      recipientId: post.authorId,
      type: 'post_comment',
      senderId: req.user._id,
      isAnonymousSender: Boolean(isAnonymous),
      senderPreview,
      referenceType: 'post',
      referenceId: post._id,
      message: `${senderLabel} commented on "${post.title.slice(0, 50)}"`,
    });
  }

  const populated = await Comment.findById(comment._id)
    .populate('authorId', 'username displayName avatar isEmailVerified')
    .lean();

  res.status(201).json({
    success: true,
    comment: {
      ...serializeComment(populated, { currentUserId: req.user._id, userVote: 0 }),
      replies: [],
    },
  });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment || comment.status === 'removed') {
    throw new AppError('Comment not found.', 404, 'COMMENT_NOT_FOUND');
  }
  if (String(comment.authorId) !== String(req.user._id)) {
    throw new AppError('You can only edit your own comments.', 403, 'FORBIDDEN');
  }

  comment.content = req.body.content;
  await comment.save();

  const populated = await Comment.findById(comment._id)
    .populate('authorId', 'username displayName avatar isEmailVerified')
    .lean();

  res.json({
    success: true,
    comment: serializeComment(populated, { currentUserId: req.user._id }),
  });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new AppError('Comment not found.', 404, 'COMMENT_NOT_FOUND');

  const isOwner = String(comment.authorId) === String(req.user._id);
  const isMod = req.user.role === 'moderator' || req.user.role === 'admin';
  if (!isOwner && !isMod) {
    throw new AppError('Not allowed to delete this comment.', 403, 'FORBIDDEN');
  }

  comment.status = 'removed';
  await comment.save();

  res.json({ success: true, message: 'Comment removed.' });
});

export const voteComment = asyncHandler(async (req, res) => {
  const { value } = req.body;
  const comment = await Comment.findOne({ _id: req.params.id, status: 'active' });
  if (!comment) throw new AppError('Comment not found.', 404, 'COMMENT_NOT_FOUND');

  const existing = await Vote.findOne({
    userId: req.user._id,
    targetType: 'comment',
    targetId: comment._id,
  });

  let upDelta = 0;
  let downDelta = 0;
  let finalVote = value;

  if (existing) {
    if (existing.value === 1) upDelta -= 1;
    if (existing.value === -1) downDelta -= 1;

    if (value === 0 || existing.value === value) {
      await existing.deleteOne();
      finalVote = 0;
    } else {
      existing.value = value;
      await existing.save();
      if (value === 1) upDelta += 1;
      if (value === -1) downDelta += 1;
    }
  } else if (value !== 0) {
    await Vote.create({
      userId: req.user._id,
      targetType: 'comment',
      targetId: comment._id,
      value,
    });
    if (value === 1) upDelta += 1;
    if (value === -1) downDelta += 1;
  }

  comment.upvotes = Math.max(0, (comment.upvotes || 0) + upDelta);
  comment.downvotes = Math.max(0, (comment.downvotes || 0) + downDelta);
  await comment.save();

  res.json({
    success: true,
    upvotes: comment.upvotes,
    downvotes: comment.downvotes,
    score: comment.upvotes - comment.downvotes,
    userVote: finalVote,
  });
});
