/**
 * Centralized single source of truth for Room / Community access control.
 *
 * - 'common'   → open to all verified NIT students
 * - 'campus'   → native students of `allowedInstituteCode` OR explicitly invited guests in `members`
 * - 'personal' → creator (`ownerId`) OR explicitly invited friends in `members`
 */
export function canAccessCommunity(community, user) {
  if (!community) return false;
  if (!community.scope || community.scope === 'common') return true;
  if (!user) return false;

  const userIdStr = String(user._id || user.id);
  const memberSet = new Set((community.members || []).map(String));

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

export function canInviteToCommunity(community, user) {
  if (!community || !user) return false;
  const userIdStr = String(user._id || user.id);

  // For a campus room: only native students of that NIT can invite outside friends
  if (community.scope === 'campus') {
    return Boolean(user.instituteCode && community.allowedInstituteCode === user.instituteCode);
  }

  // For a personal room: owner or any current member can invite friends
  if (community.scope === 'personal') {
    const memberSet = new Set((community.members || []).map(String));
    return (
      (community.ownerId && String(community.ownerId) === userIdStr) ||
      memberSet.has(userIdStr)
    );
  }

  return false;
}
