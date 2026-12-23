/**
 * Privacy Serializers — The Firewall Between Verified Identity & Public Profile.
 *
 * Core PRD Principle:
 * "The application verifies who is eligible to join, but other users interact
 *  with the identity the student has chosen to display."
 *
 * Every API response MUST pass through these helpers so private fields like
 * `email`, `passwordHash`, OTP hashes, or anonymous `authorId` never accidentally leak.
 */

export function serializePrivateUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    email: user.email,
    isEmailVerified: Boolean(user.isEmailVerified),
    username: user.username || null,
    displayName: user.displayName || '',
    avatar: user.avatar || '',
    bio: user.bio || '',
    department: user.department || '',
    academicYear: user.academicYear || '',
    pronouns: user.pronouns || '',
    interests: user.interests || [],
    role: user.role,
    instituteCode: user.instituteCode || null,
    instituteName: user.instituteName || '',
    accountStatus: user.accountStatus,
    suspensionReason: user.suspensionReason || '',
    suspendedUntil: user.suspendedUntil || null,
    warningCount: user.warningCount || 0,
    profileCompleted: Boolean(user.profileCompleted),
    privacySettings: {
      searchable: user.privacySettings?.searchable ?? true,
      allowFriendRequests: user.privacySettings?.allowFriendRequests ?? true,
      allowNonFriendProfileView: user.privacySettings?.allowNonFriendProfileView ?? true,
      allowMessagesFromNonFriends: user.privacySettings?.allowMessagesFromNonFriends ?? false,
      showOnlineStatus: user.privacySettings?.showOnlineStatus ?? true,
      showActivity: user.privacySettings?.showActivity ?? true,
      showPronouns: user.privacySettings?.showPronouns ?? true,
      showDepartment: user.privacySettings?.showDepartment ?? true,
      showInstitute: user.privacySettings?.showInstitute ?? true,
      showReadReceipts: user.privacySettings?.showReadReceipts ?? true,
    },
    savedPosts: (user.savedPosts || []).map((id) => String(id)),
    blockedUsers: (user.blockedUsers || []).map((id) => String(id)),
    createdAt: user.createdAt,
  };
}

export function serializePublicUser(user, { isFriend = false, isSelf = false } = {}) {
  if (!user) return null;
  const privacy = user.privacySettings || {};
  const canSeeDepartment = isSelf || privacy.showDepartment !== false;
  const canSeePronouns = isSelf || privacy.showPronouns !== false;
  const canSeeInstitute = isSelf || privacy.showInstitute !== false;

  return {
    id: String(user._id),
    username: user.username || 'new_student',
    displayName: user.displayName || user.username || 'NIT Student',
    avatar: user.avatar || '',
    bio: user.bio || '',
    department: canSeeDepartment ? user.department || '' : '',
    academicYear: canSeeDepartment ? user.academicYear || '' : '',
    pronouns: canSeePronouns ? user.pronouns || '' : '',
    instituteCode: canSeeInstitute ? user.instituteCode || '' : '',
    instituteName: canSeeInstitute ? user.instituteName || '' : '',
    interests: user.interests || [],
    isVerified: Boolean(user.isEmailVerified),
    role: user.role === 'moderator' || user.role === 'admin' ? user.role : 'student',
    showOnlineStatus: privacy.showOnlineStatus !== false,
    allowFriendRequests: privacy.allowFriendRequests !== false,
    allowMessagesFromNonFriends: Boolean(privacy.allowMessagesFromNonFriends),
    profileRestricted:
      !isSelf && !isFriend && privacy.allowNonFriendProfileView === false,
    createdAt: user.createdAt,
  };
}

export function serializePost(post, { currentUserId = null, userVote = 0, isSaved = false } = {}) {
  if (!post) return null;
  const authorDoc = post.authorId && typeof post.authorId === 'object' ? post.authorId : null;
  const authorIdStr = authorDoc ? String(authorDoc._id) : String(post.authorId);
  const isOwner = Boolean(currentUserId && authorIdStr === String(currentUserId));

  // If the post is anonymous, strip ALL identifying author information from the response!
  const author = post.isAnonymous
    ? {
        isAnonymous: true,
        username: null,
        displayName: 'Anonymous NITian',
        avatar: '',
        isVerified: true,
        instituteCode: '',
        instituteName: '',
      }
    : {
        isAnonymous: false,
        id: authorIdStr,
        username: authorDoc?.username || 'deleted_user',
        displayName: authorDoc?.displayName || authorDoc?.username || 'Deleted User',
        avatar: authorDoc?.avatar || '',
        isVerified: Boolean(authorDoc?.isEmailVerified),
        instituteCode:
          authorDoc?.privacySettings?.showInstitute !== false
            ? authorDoc?.instituteCode || ''
            : '',
        instituteName:
          authorDoc?.privacySettings?.showInstitute !== false
            ? authorDoc?.instituteName || ''
            : '',
        role: authorDoc?.role === 'moderator' || authorDoc?.role === 'admin' ? authorDoc.role : 'student',
      };

  const category =
    post.categoryId && typeof post.categoryId === 'object'
      ? {
          id: String(post.categoryId._id),
          name: post.categoryId.name,
          slug: post.categoryId.slug,
          icon: post.categoryId.icon,
          color: post.categoryId.color,
          scope: post.categoryId.scope || 'common',
          allowedInstituteCode: post.categoryId.allowedInstituteCode || null,
        }
      : { id: String(post.categoryId) };

  return {
    id: String(post._id),
    title: post.title,
    content: post.content,
    category,
    isAnonymous: Boolean(post.isAnonymous),
    author,
    isOwner,
    upvotes: post.upvotes || 0,
    downvotes: post.downvotes || 0,
    score: (post.upvotes || 0) - (post.downvotes || 0),
    commentsCount: post.commentsCount || 0,
    userVote,
    isSaved,
    status: post.status,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

export function serializeComment(comment, { currentUserId = null, userVote = 0 } = {}) {
  if (!comment) return null;
  const authorDoc =
    comment.authorId && typeof comment.authorId === 'object' ? comment.authorId : null;
  const authorIdStr = authorDoc ? String(authorDoc._id) : String(comment.authorId);
  const isOwner = Boolean(currentUserId && authorIdStr === String(currentUserId));
  const isRemoved = comment.status === 'removed';

  const author =
    comment.isAnonymous || isRemoved
      ? {
          isAnonymous: true,
          username: null,
          displayName: isRemoved ? '[Removed]' : 'Anonymous NITian',
          avatar: '',
          isVerified: !isRemoved,
        }
      : {
          isAnonymous: false,
          id: authorIdStr,
          username: authorDoc?.username || 'deleted_user',
          displayName: authorDoc?.displayName || authorDoc?.username || 'Deleted User',
          avatar: authorDoc?.avatar || '',
          isVerified: Boolean(authorDoc?.isEmailVerified),
        };

  return {
    id: String(comment._id),
    postId: String(comment.postId),
    parentCommentId: comment.parentCommentId ? String(comment.parentCommentId) : null,
    depth: comment.depth || 0,
    content: isRemoved ? '[This comment was removed]' : comment.content,
    isAnonymous: Boolean(comment.isAnonymous),
    author,
    isOwner,
    upvotes: comment.upvotes || 0,
    downvotes: comment.downvotes || 0,
    score: (comment.upvotes || 0) - (comment.downvotes || 0),
    userVote,
    status: comment.status,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
}
