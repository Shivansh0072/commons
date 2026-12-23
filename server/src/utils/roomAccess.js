/**
 * Centralized single source of truth for Room / Community access control & 3-day bans.
 *
 * - 'common'   → open to all verified NIT students
 * - 'campus'   → native students of `allowedInstituteCode` OR explicitly invited guests in `members`
 * - 'personal' → creator (`ownerId`) OR explicitly invited friends in `members`
 * - Active ban (`bannedUntil > now`) blocks access & re-inviting for 3 days regardless of native status.
 */

export const ROOM_BAN_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 days
export const KICK_VOTE_RATIO = 0.2; // >= 20% of room members

export function getActiveRoomBan(community, userId, now = new Date()) {
  if (!community || !userId) return null;
  const uid = String(userId);
  const entry = (community.bannedMembers || []).find(
    (b) => String(b.userId?._id || b.userId) === uid && new Date(b.bannedUntil) > now
  );
  return entry || null;
}

export function computeKickThreshold(totalMemberCount) {
  const count = Math.max(1, Number(totalMemberCount) || 1);
  return Math.max(1, Math.ceil(count * KICK_VOTE_RATIO));
}

export function canAccessCommunity(community, user, now = new Date()) {
  if (!community) return false;
  if (!community.scope || community.scope === 'common') return true;
  if (!user) return false;

  const userIdStr = String(user._id || user.id);

  // Active 3-day community vote ban overrides native OR guest access
  if (getActiveRoomBan(community, userIdStr, now)) {
    return false;
  }

  const memberSet = new Set((community.members || []).map((m) => String(m._id || m)));

  if (community.scope === 'campus') {
    if (user.instituteCode && community.allowedInstituteCode === user.instituteCode) {
      return true;
    }
    return memberSet.has(userIdStr);
  }

  if (community.scope === 'personal') {
    if (community.ownerId && String(community.ownerId) === userIdStr) return true;
    return memberSet.has(userIdStr);
  }

  return false;
}

export function canInviteToCommunity(community, user, now = new Date()) {
  if (!community || !user) return false;
  const userIdStr = String(user._id || user.id);

  if (getActiveRoomBan(community, userIdStr, now)) return false;

  // For a campus room: only native students of that NIT can invite outside friends
  if (community.scope === 'campus') {
    return Boolean(user.instituteCode && community.allowedInstituteCode === user.instituteCode);
  }

  // For a personal room: owner or any current member can invite friends
  if (community.scope === 'personal') {
    const memberSet = new Set((community.members || []).map((m) => String(m._id || m)));
    return (
      (community.ownerId && String(community.ownerId) === userIdStr) ||
      memberSet.has(userIdStr)
    );
  }

  return false;
}
