import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Community } from '../models/Community.js';
import { Friendship } from '../models/Friendship.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Vote } from '../models/Vote.js';
import { serializePost } from '../utils/privacy.js';
import { parsePagination } from '../utils/relations.js';

async function hydratePosts(posts, currentUser) {
  if (!posts.length) return [];
  const postIds = posts.map((p) => p._id);
  const votes = currentUser
    ? await Vote.find({
        userId: currentUser._id,
        targetType: 'post',
        targetId: { $in: postIds },
      }).lean()
    : [];
  const voteMap = new Map(votes.map((v) => [String(v.targetId), v.value]));
  const savedSet = new Set((currentUser?.savedPosts || []).map(String));

  return posts.map((p) =>
    serializePost(p, {
      currentUserId: currentUser?._id,
      userVote: voteMap.get(String(p._id)) || 0,
      isSaved: savedSet.has(String(p._id)),
    })
  );
}

export const getFeed = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 15, 40);
  const feedType = String(req.query.feed || 'latest').toLowerCase();
  const sortParam = String(req.query.sort || '').toLowerCase();
  const categorySlug = String(req.query.category || '').trim().toLowerCase();
  const searchQuery = String(req.query.q || '').trim();

  const blockedIds = (req.user?.blockedUsers || []).map(String);
  const filter = { status: 'active' };

  if (blockedIds.length) {
    filter.authorId = { $nin: blockedIds };
  }

  if (categorySlug) {
    const community = await Community.findOne({ slug: categorySlug }).select('_id').lean();
    if (!community) {
      return res.json({
        success: true,
        posts: [],
        pagination: { page, limit, total: 0, hasMore: false },
      });
    }
    filter.categoryId = community._id;
  }

  if (searchQuery) {
    const safeRegex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: safeRegex }, { content: safeRegex }];
  }

  if (feedType === 'saved') {
    const savedIds = req.user?.savedPosts || [];
    filter._id = { $in: savedIds };
  } else if (feedType === 'friends') {
    const friendships = await Friendship.find({
      $or: [{ userA: req.user._id }, { userB: req.user._id }],
    }).lean();
    const friendIds = friendships.map((f) =>
      String(f.userA) === String(req.user._id) ? f.userB : f.userA
    );
    // Respect anonymity: only show friends' PUBLIC (non-anonymous) posts in the Friends feed!
    filter.authorId = { $in: friendIds };
    filter.isAnonymous = false;
  } else if (feedType === 'trending') {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    filter.createdAt = { $gte: sevenDaysAgo };
  }

  let sort = { createdAt: -1 };
  const effectiveSort = sortParam || feedType;
  if (effectiveSort === 'popular' || effectiveSort === 'top') {
    sort = { score: -1, createdAt: -1 };
  } else if (effectiveSort === 'discussed') {
    sort = { commentsCount: -1, createdAt: -1 };
  } else if (effectiveSort === 'active') {
    sort = { lastActivityAt: -1 };
  } else if (effectiveSort === 'trending') {
    sort = { score: -1, commentsCount: -1, createdAt: -1 };
  }

  const [rawPosts, total] = await Promise.all([
    Post.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('authorId', 'username displayName avatar isEmailVerified role')
      .populate('categoryId', 'name slug icon color')
      .lean(),
    Post.countDocuments(filter),
  ]);

  const posts = await hydratePosts(rawPosts, req.user);

  res.json({
    success: true,
    posts,
    pagination: { page, limit, total, hasMore: skip + rawPosts.length < total },
  });
});

export const createPost = asyncHandler(async (req, res) => {
  const { title, content, categoryId, isAnonymous } = req.body;
  const community = await Community.findById(categoryId);
  if (!community || !community.isActive) {
    throw new AppError('Selected community does not exist.', 404, 'COMMUNITY_NOT_FOUND');
  }

  const post = await Post.create({
    authorId: req.user._id,
    title,
    content,
    categoryId: community._id,
    isAnonymous: Boolean(isAnonymous),
  });

  await Community.findByIdAndUpdate(community._id, { $inc: { postsCount: 1 } });

  const populated = await Post.findById(post._id)
    .populate('authorId', 'username displayName avatar isEmailVerified role')
    .populate('categoryId', 'name slug icon color')
    .lean();

  res.status(201).json({
    success: true,
    post: serializePost(populated, { currentUserId: req.user._id, userVote: 0, isSaved: false }),
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: 'active' })
    .populate('authorId', 'username displayName avatar isEmailVerified role')
    .populate('categoryId', 'name slug icon color')
    .lean();

  if (!post) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const [serialized] = await hydratePosts([post], req.user);
  res.json({ success: true, post: serialized });
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: 'active' });
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  if (String(post.authorId) !== String(req.user._id)) {
    throw new AppError('You can only edit your own posts.', 403, 'FORBIDDEN');
  }

  if (req.body.title !== undefined) post.title = req.body.title;
  if (req.body.content !== undefined) post.content = req.body.content;
  await post.save();

  const populated = await Post.findById(post._id)
    .populate('authorId', 'username displayName avatar isEmailVerified role')
    .populate('categoryId', 'name slug icon color')
    .lean();

  const [serialized] = await hydratePosts([populated], req.user);
  res.json({ success: true, post: serialized });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: 'active' });
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');

  const isOwner = String(post.authorId) === String(req.user._id);
  const isMod = req.user.role === 'moderator' || req.user.role === 'admin';
  if (!isOwner && !isMod) {
    throw new AppError('You do not have permission to delete this post.', 403, 'FORBIDDEN');
  }

  post.status = isOwner ? 'deleted' : 'removed';
  await post.save();
  await Community.findByIdAndUpdate(post.categoryId, { $inc: { postsCount: -1 } });

  res.json({ success: true, message: 'Post deleted.' });
});

export const votePost = asyncHandler(async (req, res) => {
  const { value } = req.body; // 1, -1, or 0 to remove vote
  const post = await Post.findOne({ _id: req.params.id, status: 'active' });
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');

  const existing = await Vote.findOne({
    userId: req.user._id,
    targetType: 'post',
    targetId: post._id,
  });

  let upDelta = 0;
  let downDelta = 0;
  let finalVote = value;

  if (existing) {
    // Undo old vote first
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
      targetType: 'post',
      targetId: post._id,
      value,
    });
    if (value === 1) upDelta += 1;
    if (value === -1) downDelta += 1;
  }

  post.upvotes = Math.max(0, (post.upvotes || 0) + upDelta);
  post.downvotes = Math.max(0, (post.downvotes || 0) + downDelta);
  post.score = post.upvotes - post.downvotes;
  await post.save();

  res.json({
    success: true,
    upvotes: post.upvotes,
    downvotes: post.downvotes,
    score: post.score,
    userVote: finalVote,
  });
});

export const toggleSavePost = asyncHandler(async (req, res) => {
  const postId = req.params.id;
  const postExists = await Post.exists({ _id: postId, status: 'active' });
  if (!postExists) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');

  const savedSet = new Set((req.user.savedPosts || []).map(String));
  let isSaved;
  if (savedSet.has(String(postId))) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { savedPosts: postId } });
    isSaved = false;
  } else {
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { savedPosts: postId } });
    isSaved = true;
  }

  res.json({ success: true, isSaved });
});

export const getTrendingTopics = asyncHandler(async (_req, res) => {
  const [topPosts, topCommunities] = await Promise.all([
    Post.find({ status: 'active' })
      .sort({ score: -1, commentsCount: -1, createdAt: -1 })
      .limit(5)
      .populate('categoryId', 'name slug color')
      .select('title score commentsCount categoryId createdAt')
      .lean(),
    Community.find({ isActive: true })
      .sort({ postsCount: -1 })
      .limit(6)
      .select('name slug icon color postsCount')
      .lean(),
  ]);

  res.json({
    success: true,
    trendingPosts: topPosts.map((p) => ({
      id: String(p._id),
      title: p.title,
      score: p.score || 0,
      commentsCount: p.commentsCount || 0,
      category: p.categoryId
        ? { name: p.categoryId.name, slug: p.categoryId.slug, color: p.categoryId.color }
        : null,
    })),
    popularCommunities: topCommunities.map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      color: c.color,
      postsCount: c.postsCount || 0,
    })),
  });
});
