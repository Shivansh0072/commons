import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Community } from '../models/Community.js';
import { ModerationLog } from '../models/ModerationLog.js';

export const getCommunities = asyncHandler(async (_req, res) => {
  const communities = await Community.find({ isActive: true })
    .sort({ postsCount: -1, name: 1 })
    .lean();

  res.json({
    success: true,
    communities: communities.map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      color: c.color,
      postsCount: c.postsCount || 0,
    })),
  });
});

export const getCommunityBySlug = asyncHandler(async (req, res) => {
  const community = await Community.findOne({
    slug: req.params.slug.toLowerCase(),
    isActive: true,
  }).lean();
  if (!community) {
    throw new AppError('Community not found.', 404, 'COMMUNITY_NOT_FOUND');
  }

  res.json({
    success: true,
    community: {
      id: String(community._id),
      name: community.name,
      slug: community.slug,
      description: community.description,
      icon: community.icon,
      color: community.color,
      postsCount: community.postsCount || 0,
    },
  });
});

export const createCommunity = asyncHandler(async (req, res) => {
  const community = await Community.create(req.body);
  await ModerationLog.create({
    actorId: req.user._id,
    action: 'create_community',
    targetType: 'community',
    targetId: community._id,
    reason: `Created community ${community.name}`,
  });

  res.status(201).json({
    success: true,
    community: {
      id: String(community._id),
      name: community.name,
      slug: community.slug,
      description: community.description,
      icon: community.icon,
      color: community.color,
      postsCount: 0,
    },
  });
});
