import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { FriendRequest } from '../models/FriendRequest.js';
import { Friendship, normalizePair } from '../models/Friendship.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Vote } from '../models/Vote.js';
import { RESERVED_USERNAMES } from '../utils/constants.js';
import { serializePost, serializePrivateUser, serializePublicUser } from '../utils/privacy.js';
import { areUsersFriends, isBlockedEitherWay, parsePagination } from '../utils/relations.js';

export const checkUsernameAvailability = asyncHandler(async (req, res) => {
  const raw = String(req.query.username || '').trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(raw)) {
    return res.json({
      success: true,
      available: false,
      reason: 'Use 3–20 letters, numbers, or underscores.',
    });
  }
  const lower = raw.toLowerCase();
  if (RESERVED_USERNAMES.has(lower)) {
    return res.json({ success: true, available: false, reason: 'This username is reserved.' });
  }
  const existing = await User.findOne({ usernameLower: lower }).select('_id').lean();
  const isMine = existing && req.user && String(existing._id) === String(req.user._id);
  return res.json({
    success: true,
    available: !existing || isMine,
    reason: existing && !isMine ? 'Already taken.' : null,
  });
});

export const getMyPrivateProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: serializePrivateUser(req.user) });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = { ...req.body };

  if (updates.username !== undefined) {
    const lower = updates.username.toLowerCase();
    const existing = await User.findOne({
      usernameLower: lower,
      _id: { $ne: req.user._id },
    }).lean();
    if (existing) {
      throw new AppError('That username is already taken.', 409, 'USERNAME_TAKEN');
    }
    updates.usernameLower = lower;
  }

  Object.assign(req.user, updates);
  if (req.user.username && updates.profileCompleted !== false) {
    req.user.profileCompleted = true;
  }
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: serializePrivateUser(req.user),
  });
});

export const updatePrivacySettings = asyncHandler(async (req, res) => {
  req.user.privacySettings = {
    ...req.user.privacySettings.toObject?.() || req.user.privacySettings,
    ...req.body,
  };
  await req.user.save();

  res.json({
    success: true,
    message: 'Privacy settings saved.',
    privacySettings: serializePrivateUser(req.user).privacySettings,
  });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const { page, limit, skip } = parsePagination(req.query, 20, 40);

  const blockedIds = (req.user.blockedUsers || []).map(String);
  const filter = {
    _id: { $ne: req.user._id, $nin: blockedIds },
    isEmailVerified: true,
    profileCompleted: true,
    accountStatus: { $ne: 'suspended' },
    'privacySettings.searchable': { $ne: false },
    blockedUsers: { $ne: req.user._id },
  };

  // Search ONLY public fields: username, displayName, interests (NEVER email or real identity!)
  if (q) {
    const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { usernameLower: safeRegex },
      { displayName: safeRegex },
      { interests: safeRegex },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        'username displayName avatar bio department academicYear pronouns interests instituteCode instituteName isEmailVerified role privacySettings createdAt'
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  // Determine relationship status for each returned user
  const userIds = users.map((u) => u._id);
  const [friendships, pendingRequests] = await Promise.all([
    Friendship.find({
      $or: [
        { userA: req.user._id, userB: { $in: userIds } },
        { userB: req.user._id, userA: { $in: userIds } },
      ],
    }).lean(),
    FriendRequest.find({
      status: 'pending',
      $or: [
        { senderId: req.user._id, receiverId: { $in: userIds } },
        { receiverId: req.user._id, senderId: { $in: userIds } },
      ],
    }).lean(),
  ]);

  const friendSet = new Set(
    friendships.map((f) =>
      String(f.userA) === String(req.user._id) ? String(f.userB) : String(f.userA)
    )
  );
  const outgoingSet = new Set();
  const incomingMap = new Map();
  pendingRequests.forEach((r) => {
    if (String(r.senderId) === String(req.user._id)) {
      outgoingSet.add(String(r.receiverId));
    } else {
      incomingMap.set(String(r.senderId), String(r._id));
    }
  });

  const data = users.map((u) => {
    const id = String(u._id);
    const isFriend = friendSet.has(id);
    return {
      ...serializePublicUser(u, { isFriend }),
      relationship: isFriend
        ? 'friends'
        : outgoingSet.has(id)
          ? 'request_sent'
          : incomingMap.has(id)
            ? 'request_received'
            : 'none',
      incomingRequestId: incomingMap.get(id) || null,
    };
  });

  res.json({
    success: true,
    users: data,
    pagination: { page, limit, total, hasMore: skip + users.length < total },
  });
});

export const getFriendSuggestions = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, parseInt(req.query.limit, 10) || 6));

  const myFriends = await Friendship.find({
    $or: [{ userA: req.user._id }, { userB: req.user._id }],
  }).lean();

  const excludeIds = new Set([
    String(req.user._id),
    ...(req.user.blockedUsers || []).map(String),
    ...myFriends.map((f) =>
      String(f.userA) === String(req.user._id) ? String(f.userB) : String(f.userA)
    ),
  ]);

  const pendingReqs = await FriendRequest.find({
    status: 'pending',
    $or: [{ senderId: req.user._id }, { receiverId: req.user._id }],
  }).lean();

  pendingReqs.forEach((r) => {
    excludeIds.add(String(r.senderId));
    excludeIds.add(String(r.receiverId));
  });

  const candidates = await User.find({
    _id: { $nin: Array.from(excludeIds) },
    isEmailVerified: true,
    profileCompleted: true,
    accountStatus: { $ne: 'suspended' },
    'privacySettings.searchable': { $ne: false },
    blockedUsers: { $ne: req.user._id },
  })
    .select(
      'username displayName avatar bio department academicYear pronouns interests instituteCode instituteName isEmailVerified role privacySettings createdAt'
    )
    .limit(40)
    .lean();

  const myInterests = new Set((req.user.interests || []).map((i) => i.toLowerCase()));

  const scored = candidates
    .map((u) => {
      let score = 0;
      const sharedInterests = (u.interests || []).filter((i) =>
        myInterests.has(i.toLowerCase())
      );
      score += sharedInterests.length * 3;
      if (req.user.department && u.department === req.user.department) score += 2;
      if (req.user.academicYear && u.academicYear === req.user.academicYear) score += 1;
      return { user: u, score, sharedInterests };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  res.json({
    success: true,
    suggestions: scored.map(({ user, sharedInterests }) => ({
      ...serializePublicUser(user),
      sharedInterests,
    })),
  });
});

export const getPublicProfileByUsername = asyncHandler(async (req, res) => {
  const lower = req.params.username.trim().toLowerCase();
  const target = await User.findOne({ usernameLower: lower }).lean();
  if (!target || target.accountStatus === 'suspended') {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const isSelf = String(target._id) === String(req.user._id);
  if (!isSelf && (await isBlockedEitherWay(req.user._id, target._id))) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const isFriend = !isSelf && (await areUsersFriends(req.user._id, target._id));
  const [userA, userB] = normalizePair(req.user._id, target._id);
  const [friendCount, pendingReq] = await Promise.all([
    Friendship.countDocuments({ $or: [{ userA: target._id }, { userB: target._id }] }),
    !isSelf && !isFriend
      ? FriendRequest.findOne({
          status: 'pending',
          $or: [
            { senderId: req.user._id, receiverId: target._id },
            { senderId: target._id, receiverId: req.user._id },
          ],
        }).lean()
      : null,
  ]);

  let relationship = isSelf ? 'self' : isFriend ? 'friends' : 'none';
  let incomingRequestId = null;
  let outgoingRequestId = null;
  if (pendingReq) {
    if (String(pendingReq.senderId) === String(req.user._id)) {
      relationship = 'request_sent';
      outgoingRequestId = String(pendingReq._id);
    } else {
      relationship = 'request_received';
      incomingRequestId = String(pendingReq._id);
    }
  }

  // Only show NON-anonymous posts on someone's profile (anonymous posts MUST stay unlinked!)
  const showActivity = isSelf || target.privacySettings?.showActivity !== false;
  let posts = [];
  if (showActivity && (isSelf || isFriend || target.privacySettings?.allowNonFriendProfileView !== false)) {
    const rawPosts = await Post.find({
      authorId: target._id,
      status: 'active',
      isAnonymous: false,
    })
      .sort({ createdAt: -1 })
      .limit(15)
      .populate('authorId', 'username displayName avatar isEmailVerified role instituteCode instituteName privacySettings')
      .populate('categoryId', 'name slug icon color scope allowedInstituteCode')
      .lean();

    const postIds = rawPosts.map((p) => p._id);
    const votes = await Vote.find({
      userId: req.user._id,
      targetType: 'post',
      targetId: { $in: postIds },
    }).lean();
    const voteMap = new Map(votes.map((v) => [String(v.targetId), v.value]));
    const savedSet = new Set((req.user.savedPosts || []).map(String));

    posts = rawPosts.map((p) =>
      serializePost(p, {
        currentUserId: req.user._id,
        userVote: voteMap.get(String(p._id)) || 0,
        isSaved: savedSet.has(String(p._id)),
      })
    );
  }

  res.json({
    success: true,
    profile: {
      ...serializePublicUser(target, { isFriend, isSelf }),
      friendsCount: friendCount,
      relationship,
      incomingRequestId,
      outgoingRequestId,
    },
    posts,
    _meta: { pairKey: `${userA}:${userB}` },
  });
});

export const blockUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (String(targetId) === String(req.user._id)) {
    throw new AppError('You cannot block yourself.', 400, 'INVALID_ACTION');
  }

  const target = await User.findById(targetId).select('_id').lean();
  if (!target) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { blockedUsers: target._id },
  });

  // Immediately tear down existing friendships and pending requests between the pair
  const [userA, userB] = normalizePair(req.user._id, target._id);
  await Promise.all([
    Friendship.deleteOne({ userA, userB }),
    FriendRequest.deleteMany({
      $or: [
        { senderId: req.user._id, receiverId: target._id },
        { senderId: target._id, receiverId: req.user._id },
      ],
    }),
  ]);

  res.json({ success: true, message: 'User blocked.' });
});

export const unblockUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { blockedUsers: req.params.id },
  });
  res.json({ success: true, message: 'User unblocked.' });
});

export const getBlockedUsers = asyncHandler(async (req, res) => {
  const me = await User.findById(req.user._id)
    .populate('blockedUsers', 'username displayName avatar')
    .lean();
  res.json({
    success: true,
    blockedUsers: (me?.blockedUsers || []).map((u) => ({
      id: String(u._id),
      username: u.username,
      displayName: u.displayName || u.username,
      avatar: u.avatar || '',
    })),
  });
});
