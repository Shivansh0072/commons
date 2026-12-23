export interface PrivacySettings {
  searchable: boolean;
  allowFriendRequests: boolean;
  allowNonFriendProfileView: boolean;
  allowMessagesFromNonFriends: boolean;
  showOnlineStatus: boolean;
  showActivity: boolean;
  showPronouns: boolean;
  showDepartment: boolean;
  showInstitute: boolean;
  showReadReceipts: boolean;
}

export interface PrivateUser {
  id: string;
  email: string;
  isEmailVerified: boolean;
  username: string | null;
  displayName: string;
  avatar: string;
  bio: string;
  department: string;
  academicYear: string;
  pronouns: string;
  interests: string[];
  role: 'student' | 'moderator' | 'admin';
  instituteCode?: string | null;
  instituteName?: string;
  accountStatus: 'active' | 'warned' | 'suspended';
  suspensionReason?: string;
  suspendedUntil?: string | null;
  warningCount: number;
  profileCompleted: boolean;
  privacySettings: PrivacySettings;
  savedPosts: string[];
  blockedUsers: string[];
  createdAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  department: string;
  academicYear: string;
  pronouns: string;
  instituteCode?: string;
  instituteName?: string;
  interests: string[];
  isVerified: boolean;
  role: 'student' | 'moderator' | 'admin';
  showOnlineStatus: boolean;
  allowFriendRequests: boolean;
  allowMessagesFromNonFriends: boolean;
  profileRestricted?: boolean;
  relationship?: 'self' | 'friends' | 'request_sent' | 'request_received' | 'none';
  incomingRequestId?: string | null;
  outgoingRequestId?: string | null;
  friendsCount?: number;
  personalLabel?: string;
  sharedInterests?: string[];
  isOnline?: boolean;
  createdAt: string;
}

export interface CommunityMember {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  instituteCode?: string;
  kickVotes?: number;
  hasMyKickVote?: boolean;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  scope?: 'common' | 'campus' | 'personal';
  allowedInstituteCode?: string | null;
  canAccess?: boolean;
  canInvite?: boolean;
  isOwner?: boolean;
  isGuest?: boolean;
  membersCount?: number;
  totalEligibleMembers?: number;
  kickThreshold?: number;
  maxMembers?: number;
  members?: CommunityMember[];
  postsCount: number;
}

export interface RoomInviteItem {
  id: string;
  room: {
    id: string;
    name: string;
    slug: string;
    description: string;
    color: string;
    scope: 'campus' | 'personal';
    allowedInstituteCode?: string | null;
  };
  inviter: {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    instituteCode?: string;
  };
  createdAt: string;
}

export interface PostAuthor {
  isAnonymous: boolean;
  id?: string;
  username: string | null;
  displayName: string;
  avatar: string;
  isVerified: boolean;
  instituteCode?: string;
  instituteName?: string;
  role?: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  category: {
    id: string;
    name?: string;
    slug?: string;
    icon?: string;
    color?: string;
    scope?: 'common' | 'campus' | 'personal';
    allowedInstituteCode?: string | null;
  };
  isAnonymous: boolean;
  author: PostAuthor;
  isOwner: boolean;
  upvotes: number;
  downvotes: number;
  score: number;
  commentsCount: number;
  userVote: -1 | 0 | 1;
  isSaved: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentItem {
  id: string;
  postId: string;
  parentCommentId: string | null;
  depth: number;
  content: string;
  isAnonymous: boolean;
  author: PostAuthor;
  isOwner: boolean;
  upvotes: number;
  downvotes: number;
  score: number;
  userVote: -1 | 0 | 1;
  status: string;
  createdAt: string;
  updatedAt: string;
  replies: CommentItem[];
}

export interface FriendRequestItem {
  id: string;
  user: PublicUser;
  status: string;
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  participant: PublicUser & { isOnline?: boolean };
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  clientTempId?: string | null;
  isDeletedForAll?: boolean;
  deliveredAt?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type:
    | 'friend_request'
    | 'friend_accepted'
    | 'room_invite'
    | 'new_message'
    | 'comment_reply'
    | 'post_comment'
    | 'mention'
    | 'post_vote'
    | 'moderation_warning'
    | 'announcement';
  message: string;
  isRead: boolean;
  referenceType: string;
  referenceId: string | null;
  sender: PostAuthor | null;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporter: { id: string; username: string } | null;
  targetType: 'user' | 'post' | 'comment' | 'message';
  targetId: string;
  targetPreview: Record<string, any> | null;
  reason: string;
  description: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed' | 'escalated';
  resolutionNote: string;
  resolvedAt: string | null;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'info' | 'success' | 'error' | 'warning';
}
