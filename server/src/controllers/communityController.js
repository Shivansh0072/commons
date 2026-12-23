import crypto from 'crypto';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Community } from '../models/Community.js';
import { ModerationLog } from '../models/ModerationLog.js';
import { RoomInvite } from '../models/RoomInvite.js';
import { User } from '../models/User.js';
import { createNotification } from '../utils/relations.js';
import { canAccessCommunity, canInviteToCommunity } from '../utils/roomAccess.js';

function serializeCommunity(c, user = null) {
  const canAccess = canAccessCommunity(c, user);
  const canInvite = canInviteToCommunity(c, user);
  const userIdStr = user ? String(user._id || user.id) : null;
  const isOwner = Boolean(c.ownerId && userIdStr && String(c.ownerId) === userIdStr);
  const isNativeCampus = Boolean(
    c.scope === 'campus' && user?.instituteCode && c.allowedInstituteCode === user.instituteCode
  );
  const isGuest = Boolean(
    c.scope === 'campus' &&
      !isNativeCampus &&
      userIdStr &&
      (c.members || []).some((m) => String(m._id || m) === userIdStr)
  );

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
    membersCount: Array.isArray(c.members) ? c.members.length : 0,
    maxMembers: c.maxMembers || 25,
    canAccess,
    canInvite,
    isOwner,
    isGuest,
  };
}

export const getCommunities = asyncHandler(async (req, res) => {
  const scopeFilter = String(req.query.scope || '').toLowerCase();
  const user = req.user || null;
  const userId = user?._id;
  const userCode = user?.instituteCode || null;

  const filter = { isActive: true };
  if (scopeFilter === 'common' || scopeFilter === 'campus' || scopeFilter === 'personal') {
    filter.scope = scopeFilter;
  }

  // Personal rooms are strictly invisible to non-members!
  if (userId) {
    filter.$or = [
      { scope: { $ne: 'personal' } },
      { ownerId: userId },
      { members: userId },
    ];
  } else {
    filter.scope = { $ne: 'personal' };
  }

  const communities = await Community.find(filter)
    .sort({ postsCount: -1, name: 1 })
    .lean();

  const serialized = communities.map((c) => serializeCommunity(c, user));

  // Order: My Native Campus → My Personal Rooms → Guest Campus Rooms → Common Pools → Locked NITs
  serialized.sort((a, b) => {
    const rank = (c) => {
      if (c.scope === 'campus' && c.allowedInstituteCode === userCode) return 1;
      if (c.scope === 'personal') return 2;
      if (c.scope === 'campus' && c.isGuest) return 3;
      if (c.scope === 'common') return 4;
      return 5;
    };
    const rA = rank(a);
    const rB = rank(b);
    if (rA !== rB) return rA - rB;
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
  })
    .populate('members', 'username displayName avatar instituteCode instituteName privacySettings')
    .lean();

  if (!community) {
    throw new AppError('Room not found.', 404, 'COMMUNITY_NOT_FOUND');
  }

  if (!canAccessCommunity(community, req.user)) {
    throw new AppError(
      community.scope === 'personal'
        ? 'This personal room is invite-only.'
        : `This private room is exclusively for verified ${community.allowedInstituteCode} students (or their invited guests).`,
      403,
      'CAMPUS_ONLY'
    );
  }

  const memberList = (community.members || [])
    .filter((m) => m && typeof m === 'object')
    .map((m) => ({
      id: String(m._id),
      username: m.username,
      displayName: m.displayName || m.username,
      avatar: m.avatar || '',
      instituteCode: m.privacySettings?.showInstitute !== false ? m.instituteCode || '' : '',
    }));

  res.json({
    success: true,
    community: {
      ...serializeCommunity(community, req.user),
      members: memberList,
    },
  });
});

// Create a Personal Friend Room (for 5-6 friends or up to 25 across ANY NIT!)
export const createPersonalRoom = asyncHandler(async (req, res) => {
  const { name, description, color, inviteUserIds = [] } = req.body;

  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32) || 'room';
  const uniqueSuffix = crypto.randomBytes(3).toString('hex');
  const slug = `room-${baseSlug}-${uniqueSuffix}`;

  const room = await Community.create({
    name,
    slug,
    description: description || 'Private friend room on NIT Commons.',
    icon: 'Users',
    color: color || '#0ea5e9',
    scope: 'personal',
    allowedInstituteCode: null,
    ownerId: req.user._id,
    members: [req.user._id],
    maxMembers: 25,
  });

  // Send room invites to any friends selected during creation
  const uniqueInvitees = [...new Set(inviteUserIds.map(String))].filter(
    (id) => id !== String(req.user._id)
  );
  let invitedCount = 0;

  for (const inviteeId of uniqueInvitees.slice(0, 20)) {
    const exists = await User.exists({ _id: inviteeId, isEmailVerified: true });
    if (!exists) continue;
    try {
      const invite = await RoomInvite.create({
        communityId: room._id,
        inviterId: req.user._id,
        inviteeId,
        status: 'pending',
      });
      await createNotification(req.app, {
        recipientId: inviteeId,
        type: 'room_invite',
        senderId: req.user._id,
        senderPreview: {
          id: String(req.user._id),
          username: req.user.username,
          displayName: req.user.displayName || req.user.username,
          avatar: req.user.avatar || '',
        },
        referenceType: 'room_invite',
        referenceId: invite._id,
        message: `@${req.user.username} invited you to the private room "${room.name}".`,
      });
      invitedCount += 1;
    } catch {
      /* ignore duplicate invite errors */
    }
  }

  res.status(201).json({
    success: true,
    message:
      invitedCount > 0
        ? `Personal room created & ${invitedCount} invite(s) sent!`
        : 'Personal room created!',
    community: serializeCommunity(room, req.user),
  });
});

// Invite a friend (from same or ANY other NIT!) into your campus room OR personal room
export const inviteToRoom = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { inviteeId } = req.body;

  const community = await Community.findOne({ slug: slug.toLowerCase(), isActive: true });
  if (!community) throw new AppError('Room not found.', 404, 'COMMUNITY_NOT_FOUND');

  if (!canInviteToCommunity(community, req.user)) {
    throw new AppError(
      community.scope === 'campus'
        ? `Only verified ${community.allowedInstituteCode} students can invite friends to this room.`
        : 'You do not have permission to invite people to this room.',
      403,
      'FORBIDDEN'
    );
  }

  const invitee = await User.findById(inviteeId).select('username displayName instituteCode isEmailVerified');
  if (!invitee || !invitee.isEmailVerified) {
    throw new AppError('Student not found.', 404, 'USER_NOT_FOUND');
  }

  if (community.scope === 'campus' && invitee.instituteCode === community.allowedInstituteCode) {
    throw new AppError(
      `@${invitee.username} already belongs to ${community.name}!`,
      400,
      'ALREADY_MEMBER'
    );
  }

  if (community.members.some((m) => String(m) === String(invitee._id))) {
    throw new AppError(`@${invitee.username} is already a member of this room.`, 409, 'ALREADY_MEMBER');
  }

  if (community.scope === 'personal' && community.members.length >= (community.maxMembers || 25)) {
    throw new AppError('This personal room has reached its member limit.', 400, 'ROOM_FULL');
  }

  const existingPending = await RoomInvite.findOne({
    communityId: community._id,
    inviteeId: invitee._id,
    status: 'pending',
  });
  if (existingPending) {
    throw new AppError(`An invite is already pending for @${invitee.username}.`, 409, 'INVITE_PENDING');
  }

  const invite = await RoomInvite.create({
    communityId: community._id,
    inviterId: req.user._id,
    inviteeId: invitee._id,
    status: 'pending',
  });

  await createNotification(req.app, {
    recipientId: invitee._id,
    type: 'room_invite',
    senderId: req.user._id,
    senderPreview: {
      id: String(req.user._id),
      username: req.user.username,
      displayName: req.user.displayName || req.user.username,
      avatar: req.user.avatar || '',
    },
    referenceType: 'room_invite',
    referenceId: invite._id,
    message: `@${req.user.username} invited you to join "${community.name}".`,
  });

  res.status(201).json({
    success: true,
    message: `Invite sent to @${invitee.username}!`,
  });
});

export const getMyRoomInvites = asyncHandler(async (req, res) => {
  const invites = await RoomInvite.find({
    inviteeId: req.user._id,
    status: 'pending',
  })
    .sort({ createdAt: -1 })
    .populate('communityId', 'name slug description color scope allowedInstituteCode')
    .populate('inviterId', 'username displayName avatar instituteCode')
    .lean();

  res.json({
    success: true,
    invites: invites
      .filter((i) => i.communityId && i.inviterId)
      .map((i) => ({
        id: String(i._id),
        room: {
          id: String(i.communityId._id),
          name: i.communityId.name,
          slug: i.communityId.slug,
          description: i.communityId.description,
          color: i.communityId.color,
          scope: i.communityId.scope,
          allowedInstituteCode: i.communityId.allowedInstituteCode,
        },
        inviter: {
          id: String(i.inviterId._id),
          username: i.inviterId.username,
          displayName: i.inviterId.displayName || i.inviterId.username,
          avatar: i.inviterId.avatar || '',
          instituteCode: i.inviterId.instituteCode || '',
        },
        createdAt: i.createdAt,
      })),
  });
});

export const acceptRoomInvite = asyncHandler(async (req, res) => {
  const invite = await RoomInvite.findOne({
    _id: req.params.id,
    inviteeId: req.user._id,
    status: 'pending',
  });
  if (!invite) throw new AppError('Room invite not found.', 404, 'INVITE_NOT_FOUND');

  invite.status = 'accepted';
  await invite.save();

  const room = await Community.findByIdAndUpdate(
    invite.communityId,
    { $addToSet: { members: req.user._id } },
    { new: true }
  );

  res.json({
    success: true,
    message: room ? `Joined ${room.name}!` : 'Invite accepted!',
    slug: room?.slug || null,
  });
});

export const rejectRoomInvite = asyncHandler(async (req, res) => {
  const invite = await RoomInvite.findOne({
    _id: req.params.id,
    inviteeId: req.user._id,
    status: 'pending',
  });
  if (!invite) throw new AppError('Room invite not found.', 404, 'INVITE_NOT_FOUND');
  invite.status = 'rejected';
  await invite.save();
  res.json({ success: true, message: 'Invite declined.' });
});

export const leaveOrDeleteRoom = asyncHandler(async (req, res) => {
  const community = await Community.findOne({ slug: req.params.slug.toLowerCase() });
  if (!community) throw new AppError('Room not found.', 404, 'COMMUNITY_NOT_FOUND');

  const isOwner = community.ownerId && String(community.ownerId) === String(req.user._id);
  if (community.scope === 'personal' && isOwner) {
    community.isActive = false;
    await community.save();
    return res.json({ success: true, message: 'Personal room deleted.' });
  }

  await Community.findByIdAndUpdate(community._id, { $pull: { members: req.user._id } });
  res.json({ success: true, message: `You left ${community.name}.` });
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
    community: serializeCommunity(community, req.user),
  });
});
