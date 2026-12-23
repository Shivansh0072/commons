import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Community } from '../models/Community.js';
import { ModerationLog } from '../models/ModerationLog.js';

function serializeCommunity(c, userInstituteCode = null) {
  const isCampus = c.scope === 'campus';
  const canAccess = !isCampus || (userInstituteCode && c.allowedInstituteCode === userInstituteCode);
  return {
    id: String(c._id),
    name: c.name,
    slug: c.slug,
    description: c.description,
    icon: c.icon,
    color: c.color,
    scope: c.scope || 'common',
    allowedInstituteCode: c.allowedInstituteCode || null,
    postsCount: c.postsCount || 0,
    canAccess: Boolean(canAccess),
  };
}

export const getCommunities = asyncHandler(async (req, res) => {
  const scopeFilter = String(req.query.scope || '').toLowerCase();
  const userCode = req.user?.instituteCode || null;

  const filter = { isActive: true };
  if (scopeFilter === 'common' || scopeFilter === 'campus') {
    filter.scope = scopeFilter;
  }

  const communities = await Community.find(filter)
    .sort({ scope: 1, postsCount: -1, name: 1 })
    .lean();

  const serialized = communities.map((c) => serializeCommunity(c, userCode));

  // Pin the logged-in student's own private campus room first when browsing
  serialized.sort((a, b) => {
    const aMine = userCode && a.scope === 'campus' && a.allowedInstituteCode === userCode ? 1 : 0;
    const bMine = userCode && b.scope === 'campus' && b.allowedInstituteCode === userCode ? 1 : 0;
    if (aMine !== bMine) return bMine - aMine;
    if (a.scope !== b.scope) return a.scope === 'common' ? -1 : 1;
    return (b.postsCount || 0) - (a.postsCount || 0);
  });

  res.json({
    success: true,
    communities: serialized,
    myCampusCode: userCode,
  });
});

export const getCommunityBySlug = asyncHandler(async (req, res) => {
  const community = await Community.findOne({
    slug: req.params.slug.toLowerCase(),
    isActive: true,
  }).lean();
  if (!community) {
    throw new AppError('Community room not found.', 404, 'COMMUNITY_NOT_FOUND');
  }

  const userCode = req.user?.instituteCode || null;
  if (community.scope === 'campus' && community.allowedInstituteCode !== userCode) {
    throw new AppError(
      `This private room is exclusively for verified ${community.allowedInstituteCode} students.`,
      403,
      'CAMPUS_ONLY'
    );
  }

  res.json({
    success: true,
    community: serializeCommunity(community, userCode),
  });
});

export const createCommunity = asyncHandler(async (req, res) => {
  const community = await Community.create({
    ...req.body,
    scope: 'common',
    allowedInstituteCode: null,
  });
  await ModerationLog.create({
    actorId: req.user._id,
    action: 'create_community',
    targetType: 'community',
    targetId: community._id,
    reason: `Created community ${community.name}`,
  });

  res.status(201).json({
    success: true,
    community: serializeCommunity(community, req.user?.instituteCode),
  });
});
