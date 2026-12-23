import crypto from 'crypto';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Community } from '../models/Community.js';
import { ModerationLog } from '../models/ModerationLog.js';
import { RoomInvite } from '../models/RoomInvite.js';
import { RoomKickVote } from '../models/RoomKickVote.js';
import { User } from '../models/User.js';
import { createNotification } from '../utils/relations.js';
import {
  canAccessCommunity,
  canInviteToCommunity,
  computeKickThreshold,
  getActiveRoomBan,
  ROOM_BAN_DURATION_MS,
} from '../utils/roomAccess.js';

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
    const activeBan = getActiveRoomBan(community, req.user?._id);
    if (activeBan) {
      const hoursLeft = Math.max(
        1,
        Math.ceil((new Date(activeBan.bannedUntil).getTime() - Date.now()) / (60 * 60 * 1000))
      );
      throw new AppError(
        `You were temporarily removed from ${community.name} by community vote. Ban expires in ~${hoursLeft} hour(s).`,
        403,
        'ROOM_BANNED'
      );
    }
    throw new AppError(
      community.scope === 'personal'
        ? 'This personal room is invite-only.'
        : `This private room is exclusively for verified ${community.allowedInstituteCode} students (or their invited guests).`,
      403,
      'CAMPUS_ONLY'
    );
  }

  // Also return native campus students count so 20% threshold is accurate & transparent
  let totalEligibleMembers = (community.members || []).length;
  if (community.scope === 'campus') {
    const nativeCount = await User.countDocuments({
      instituteCode: community.allowedInstituteCode,
      isEmailVerified: true,
      accountStatus: { $ne: 'suspended' },
    });
    totalEligibleMembers = nativeCount + (community.members || []).length;
  }

  const voteAgg = await RoomKickVote.aggregate([
    { $match: { communityId: community._id } },
    { $group: { _id: '$targetUserId', count: { $sum: 1 } } },
  ]);
  const votesByTarget = new Map(voteAgg.map((v) => [String(v._id), v.count]));
  const myVotes = req.user
    ? await RoomKickVote.find({ communityId: community._id, voterId: req.user._id })
        .select('targetUserId')
        .lean()
    : [];
  const myVotedSet = new Set(myVotes.map((v) => String(v.targetUserId)));

  const kickThreshold = computeKickThreshold(totalEligibleMembers);

  const memberList = (community.members || [])
    .filter((m) => m && typeof m === 'object')
    .map((m) => ({
      id: String(m._id),
      username: m.username,
      displayName: m.displayName || m.username,
      avatar: m.avatar || '',
      instituteCode: m.privacySettings?.showInstitute !== false ? m.instituteCode || '' : '',
      kickVotes: votesByTarget.get(String(m._id)) || 0,
      hasMyKickVote: myVotedSet.has(String(m._id)),
    }));

  res.json({
    success: true,
    community: {
      ...serializeCommunity(community, req.user),
      members: memberList,
      totalEligibleMembers,
      kickThreshold,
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

  // Enforce 3-day room ban after >=20% community vote removal
  const activeBan = getActiveRoomBan(community, invitee._id);
  if (activeBan) {
    const hoursLeft = Math.max(
      1,
      Math.ceil((new Date(activeBan.bannedUntil).getTime() - Date.now()) / (60 * 60 * 1000))
    );
    throw new AppError(
      `@${invitee.username} was removed by room vote and cannot be re-invited for ~${hoursLeft} more hour(s).`,
      403,
      'ROOM_BANNED'
    );
  }

  // Clean up any expired ban record before sending a fresh invite
  if ((community.bannedMembers || []).some((b) => String(b.userId) === String(invitee._id))) {
    community.bannedMembers = community.bannedMembers.filter(
      (b) => String(b.userId) !== String(invitee._id)
    );
    await community.save();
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

  const room = await Community.findById(invite.communityId);
  if (!room || !room.isActive) {
    throw new AppError('This room is no longer available.', 404, 'COMMUNITY_NOT_FOUND');
  }

  const activeBan = getActiveRoomBan(room, req.user._id);
  if (activeBan) {
    const hoursLeft = Math.max(
      1,
      Math.ceil((new Date(activeBan.bannedUntil).getTime() - Date.now()) / (60 * 60 * 1000))
    );
    throw new AppError(
      `You are temporarily banned from ${room.name} for ~${hoursLeft} more hour(s).`,
      403,
      'ROOM_BANNED'
    );
  }

  invite.status = 'accepted';
  await invite.save();

  await Community.findByIdAndUpdate(invite.communityId, {
    $addToSet: { members: req.user._id },
    $pull: { bannedMembers: { userId: req.user._id } },
  });

  res.json({
    success: true,
    message: `Joined ${room.name}!`,
    slug: room.slug,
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

export const voteRemoveFromRoom = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { targetUserId, reason } = req.body;

  if (String(targetUserId) === String(req.user._id)) {
    throw new AppError('You cannot vote to remove yourself.', 400, 'INVALID_ACTION');
  }

  const community = await Community.findOne({ slug: slug.toLowerCase(), isActive: true });
  if (!community) throw new AppError('Room not found.', 404, 'COMMUNITY_NOT_FOUND');

  if (community.scope === 'common') {
    throw new AppError(
      'Use the standard report button for open inter-NIT pools.',
      400,
      'INVALID_SCOPE'
    );
  }

  if (!canAccessCommunity(community, req.user)) {
    throw new AppError('Only members of this room can vote to remove someone.', 403, 'FORBIDDEN');
  }

  const target = await User.findById(targetUserId).select('username instituteCode isEmailVerified');
  if (!target) throw new AppError('Member not found.', 404, 'USER_NOT_FOUND');

  if (community.ownerId && String(community.ownerId) === String(target._id)) {
    throw new AppError('The room creator cannot be vote-removed.', 400, 'CANNOT_REMOVE_OWNER');
  }

  // Record one unique vote per voter per target per room
  await RoomKickVote.findOneAndUpdate(
    { communityId: community._id, targetUserId: target._id, voterId: req.user._id },
    {
      communityId: community._id,
      targetUserId: target._id,
      voterId: req.user._id,
      reason: reason || 'Disruptive behavior reported by member',
    },
    { upsert: true, new: true }
  );

  // Calculate total eligible room members (native NITians + invited guests, or personal squad members)
  let totalMembers = (community.members || []).length;
  if (community.scope === 'campus') {
    const nativeCount = await User.countDocuments({
      instituteCode: community.allowedInstituteCode,
      isEmailVerified: true,
      accountStatus: { $ne: 'suspended' },
    });
    totalMembers = nativeCount + (community.members || []).length;
  }

  const votesCount = await RoomKickVote.countDocuments({
    communityId: community._id,
    targetUserId: target._id,
  });
  const threshold = computeKickThreshold(totalMembers);
  const ratio = votesCount / Math.max(1, totalMembers);

  let removed = false;
  let bannedUntil = null;

  if (votesCount >= threshold) {
    removed = true;
    bannedUntil = new Date(Date.now() + ROOM_BAN_DURATION_MS);

    // Remove from room members (outsider guest or personal room member) & add 3-day ban
    community.members = (community.members || []).filter(
      (m) => String(m) !== String(target._id)
    );
    community.bannedMembers = (community.bannedMembers || []).filter(
      (b) => String(b.userId) !== String(target._id)
    );
    community.bannedMembers.push({
      userId: target._id,
      bannedUntil,
      reason: reason || 'Removed by >=20% room member vote',
      votesCount,
    });
    await community.save();

    // Cancel any pending invites for this user in this room & reset completed vote cycle
    await Promise.all([
      RoomInvite.updateMany(
        { communityId: community._id, inviteeId: target._id, status: 'pending' },
        { $set: { status: 'cancelled' } }
      ),
      RoomKickVote.deleteMany({ communityId: community._id, targetUserId: target._id }),
      ModerationLog.create({
        actorId: req.user._id,
        action: 'room_vote_ban',
        targetType: 'user',
        targetId: target._id,
        reason: `Removed from ${community.name} by ${votesCount}/${totalMembers} (${Math.round(ratio * 100)}%) vote — 3-day ban`,
        metadata: { communityId: String(community._id), bannedUntil },
      }),
      createNotification(req.app, {
        recipientId: target._id,
        type: 'moderation_warning',
        referenceType: 'community',
        referenceId: community._id,
        message: `You were removed from "${community.name}" by community vote (>=20%) and cannot rejoin for 3 days. After 3 days, a fresh invite is required for guest/personal access.`,
      }),
    ]);
  }

  res.json({
    success: true,
    removed,
    votesCount,
    totalMembers,
    threshold,
    bannedUntil,
    message: removed
      ? `@${target.username} reached ${Math.round(ratio * 100)}% votes and was removed + banned from ${community.name} for 3 days.`
      : `Vote recorded (${votesCount}/${threshold} needed — 20% of room members to remove).`,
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
    community: serializeCommunity(community, req.user),
  });
});
