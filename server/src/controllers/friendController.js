import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { FriendLabel } from '../models/FriendLabel.js';
import { FriendRequest } from '../models/FriendRequest.js';
import { Friendship, normalizePair } from '../models/Friendship.js';
import { User } from '../models/User.js';
import { DEFAULT_FRIEND_LABELS } from '../utils/constants.js';
import { serializePublicUser } from '../utils/privacy.js';
import { areUsersFriends, createNotification, isBlockedEitherWay } from '../utils/relations.js';

export const sendFriendRequest = asyncHandler(async (req, res) => {
  const { receiverId } = req.body;
  if (String(receiverId) === String(req.user._id)) {
    throw new AppError('You cannot send a friend request to yourself.', 400, 'INVALID_ACTION');
  }

  const receiver = await User.findById(receiverId).select(
    'username displayName avatar privacySettings accountStatus'
  );
  if (!receiver || receiver.accountStatus === 'suspended') {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  if (await isBlockedEitherWay(req.user._id, receiver._id)) {
    throw new AppError('Unable to send a friend request to this user.', 403, 'BLOCKED');
  }

  if (receiver.privacySettings?.allowFriendRequests === false) {
    throw new AppError('This user is not accepting friend requests right now.', 403, 'REQUESTS_DISABLED');
  }

  if (await areUsersFriends(req.user._id, receiver._id)) {
    throw new AppError('You are already friends!', 409, 'ALREADY_FRIENDS');
  }

  const reversePending = await FriendRequest.findOne({
    senderId: receiver._id,
    receiverId: req.user._id,
    status: 'pending',
  });
  if (reversePending) {
    throw new AppError(
      'This user already sent you a friend request. Check your pending requests!',
      409,
      'REVERSE_REQUEST_EXISTS'
    );
  }

  const existingPending = await FriendRequest.findOne({
    senderId: req.user._id,
    receiverId: receiver._id,
    status: 'pending',
  });
  if (existingPending) {
    throw new AppError('Friend request already pending.', 409, 'REQUEST_PENDING');
  }

  const request = await FriendRequest.create({
    senderId: req.user._id,
    receiverId: receiver._id,
    status: 'pending',
  });

  await createNotification(req.app, {
    recipientId: receiver._id,
    type: 'friend_request',
    senderId: req.user._id,
    senderPreview: {
      id: String(req.user._id),
      username: req.user.username,
      displayName: req.user.displayName || req.user.username,
      avatar: req.user.avatar || '',
    },
    referenceType: 'friend_request',
    referenceId: request._id,
    message: `@${req.user.username} sent you a friend request.`,
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${String(receiver._id)}`).emit('friend:request', {
      requestId: String(request._id),
      from: {
        id: String(req.user._id),
        username: req.user.username,
        displayName: req.user.displayName || req.user.username,
        avatar: req.user.avatar || '',
      },
    });
  }

  res.status(201).json({
    success: true,
    message: 'Friend request sent!',
    request: {
      id: String(request._id),
      receiverId: String(receiver._id),
      status: request.status,
      createdAt: request.createdAt,
    },
  });
});

export const getIncomingRequests = asyncHandler(async (req, res) => {
  const requests = await FriendRequest.find({
    receiverId: req.user._id,
    status: 'pending',
  })
    .sort({ createdAt: -1 })
    .populate(
      'senderId',
      'username displayName avatar bio department academicYear pronouns interests isEmailVerified role privacySettings createdAt'
    )
    .lean();

  res.json({
    success: true,
    requests: requests
      .filter((r) => r.senderId)
      .map((r) => ({
        id: String(r._id),
        user: serializePublicUser(r.senderId),
        status: r.status,
        createdAt: r.createdAt,
      })),
  });
});

export const getSentRequests = asyncHandler(async (req, res) => {
  const requests = await FriendRequest.find({
    senderId: req.user._id,
    status: 'pending',
  })
    .sort({ createdAt: -1 })
    .populate(
      'receiverId',
      'username displayName avatar bio department academicYear pronouns interests isEmailVerified role privacySettings createdAt'
    )
    .lean();

  res.json({
    success: true,
    requests: requests
      .filter((r) => r.receiverId)
      .map((r) => ({
        id: String(r._id),
        user: serializePublicUser(r.receiverId),
        status: r.status,
        createdAt: r.createdAt,
      })),
  });
});

export const acceptFriendRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findOne({
    _id: req.params.id,
    receiverId: req.user._id,
    status: 'pending',
  });
  if (!request) {
    throw new AppError('Friend request not found.', 404, 'REQUEST_NOT_FOUND');
  }

  request.status = 'accepted';
  await request.save();

  const [userA, userB] = normalizePair(request.senderId, request.receiverId);
  await Friendship.findOneAndUpdate(
    { userA, userB },
    { userA, userB },
    { upsert: true, new: true }
  );

  await createNotification(req.app, {
    recipientId: request.senderId,
    type: 'friend_accepted',
    senderId: req.user._id,
    senderPreview: {
      id: String(req.user._id),
      username: req.user.username,
      displayName: req.user.displayName || req.user.username,
      avatar: req.user.avatar || '',
    },
    referenceType: 'user',
    referenceId: req.user._id,
    message: `@${req.user.username} accepted your friend request!`,
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${String(request.senderId)}`).emit('friend:accepted', {
      by: {
        id: String(req.user._id),
        username: req.user.username,
        displayName: req.user.displayName || req.user.username,
        avatar: req.user.avatar || '',
      },
    });
  }

  res.json({ success: true, message: 'Friend request accepted!' });
});

export const rejectFriendRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findOne({
    _id: req.params.id,
    receiverId: req.user._id,
    status: 'pending',
  });
  if (!request) {
    throw new AppError('Friend request not found.', 404, 'REQUEST_NOT_FOUND');
  }
  request.status = 'rejected';
  await request.save();
  res.json({ success: true, message: 'Friend request rejected.' });
});

export const cancelFriendRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findOne({
    _id: req.params.id,
    senderId: req.user._id,
    status: 'pending',
  });
  if (!request) {
    throw new AppError('Pending request not found.', 404, 'REQUEST_NOT_FOUND');
  }
  request.status = 'cancelled';
  await request.save();
  res.json({ success: true, message: 'Friend request cancelled.' });
});

export const getFriends = asyncHandler(async (req, res) => {
  const labelFilter = String(req.query.label || '').trim();

  const friendships = await Friendship.find({
    $or: [{ userA: req.user._id }, { userB: req.user._id }],
  })
    .populate(
      'userA',
      'username displayName avatar bio department academicYear pronouns interests isEmailVerified role privacySettings createdAt'
    )
    .populate(
      'userB',
      'username displayName avatar bio department academicYear pronouns interests isEmailVerified role privacySettings createdAt'
    )
    .lean();

  const labels = await FriendLabel.find({ ownerId: req.user._id }).lean();
  const labelMap = new Map(labels.map((l) => [String(l.friendId), l.label]));

  let friends = friendships
    .map((f) => {
      const friendDoc =
        String(f.userA?._id) === String(req.user._id) ? f.userB : f.userA;
      if (!friendDoc) return null;
      const friendId = String(friendDoc._id);
      return {
        ...serializePublicUser(friendDoc, { isFriend: true }),
        friendshipId: String(f._id),
        friendsSince: f.createdAt,
        personalLabel: labelMap.get(friendId) || 'Friends',
      };
    })
    .filter(Boolean);

  if (labelFilter && labelFilter !== 'All') {
    friends = friends.filter((f) => f.personalLabel === labelFilter);
  }

  const availableLabels = Array.from(
    new Set([...DEFAULT_FRIEND_LABELS, ...(req.user.customFriendLabels || [])])
  );

  res.json({
    success: true,
    friends,
    availableLabels,
  });
});

export const removeFriend = asyncHandler(async (req, res) => {
  const [userA, userB] = normalizePair(req.user._id, req.params.id);
  const deleted = await Friendship.findOneAndDelete({ userA, userB });
  if (!deleted) {
    throw new AppError('Friendship not found.', 404, 'NOT_FRIENDS');
  }
  await FriendLabel.deleteMany({
    $or: [
      { ownerId: req.user._id, friendId: req.params.id },
      { ownerId: req.params.id, friendId: req.user._id },
    ],
  });
  res.json({ success: true, message: 'Friend removed.' });
});

export const setFriendLabel = asyncHandler(async (req, res) => {
  const friendId = req.params.id;
  const { label } = req.body;

  if (!(await areUsersFriends(req.user._id, friendId))) {
    throw new AppError('You can only label users on your friend list.', 400, 'NOT_FRIENDS');
  }

  if (!label) {
    await FriendLabel.deleteOne({ ownerId: req.user._id, friendId });
    return res.json({ success: true, label: 'Friends' });
  }

  await FriendLabel.findOneAndUpdate(
    { ownerId: req.user._id, friendId },
    { ownerId: req.user._id, friendId, label },
    { upsert: true, new: true }
  );

  // Save custom label to owner's reusable list so it appears in filter chips
  if (!DEFAULT_FRIEND_LABELS.includes(label)) {
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { customFriendLabels: label },
    });
  }

  res.json({
    success: true,
    message: 'Private friend category updated.',
    label,
  });
});
