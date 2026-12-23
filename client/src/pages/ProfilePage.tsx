import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Ban, Flag, Lock, MessageCircle, Settings, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import type { Post, PublicUser } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { ReportModal } from '../components/moderation/ReportModal';
import { PostCard } from '../components/posts/PostCard';
import { Avatar, EmptyState, LoadingSpinner, VerifiedBadge } from '../components/ui';

export function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { onlineUsers } = useSocket();
  const { toast } = useToast();

  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${encodeURIComponent(username)}`);
      setProfile(data.profile);
      setPosts(data.posts || []);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSendRequest = async () => {
    if (!profile) return;
    try {
      await api.post('/friends/requests', { receiverId: profile.id });
      toast({ title: 'Friend request sent!', variant: 'success' });
      loadProfile();
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleAccept = async () => {
    if (!profile?.incomingRequestId) return;
    try {
      await api.post(`/friends/requests/${profile.incomingRequestId}/accept`);
      toast({ title: 'You are now friends!', variant: 'success' });
      loadProfile();
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleMessage = async () => {
    if (!profile) return;
    try {
      const { data } = await api.post('/conversations', { participantId: profile.id });
      navigate(`/messages/${data.conversation.id}`);
    } catch (err) {
      toast({ title: 'Cannot start chat', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleRemoveFriend = async () => {
    if (!profile || !window.confirm(`Remove @${profile.username} from your friends?`)) return;
    try {
      await api.delete(`/friends/${profile.id}`);
      toast({ title: 'Friend removed', variant: 'success' });
      loadProfile();
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleBlock = async () => {
    if (!profile || !window.confirm(`Block @${profile.username}? They will not be able to message or send you requests.`)) return;
    try {
      await api.post(`/users/${profile.id}/block`);
      toast({ title: 'User blocked', variant: 'success' });
      navigate('/friends');
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppLayout>
      {loading ? (
        <LoadingSpinner />
      ) : !profile ? (
        <EmptyState
          icon={Lock}
          title="Profile unavailable"
          description="This student profile doesn’t exist or is hidden."
        />
      ) : (
        <div className="space-y-5">
          <div className="card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <Avatar
                  name={profile.displayName}
                  src={profile.avatar}
                  size="xl"
                  isOnline={profile.showOnlineStatus && onlineUsers.has(profile.id)}
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                      {profile.displayName}
                    </h1>
                    {profile.isVerified && <VerifiedBadge role={profile.role} />}
                  </div>
                  <p className="text-sm text-slate-400">
                    @{profile.username}
                    {profile.pronouns ? ` • ${profile.pronouns}` : ''}
                  </p>
                  {profile.instituteName && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                      <span className="font-mono font-semibold">{profile.instituteCode}</span>
                      <span>· {profile.instituteName}</span>
                    </span>
                  )}
                  {(profile.department || profile.academicYear) && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {[profile.department, profile.academicYear].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 pt-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {profile.friendsCount ?? 0}
                    </span>{' '}
                    friends
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {profile.relationship === 'self' ? (
                  <Link to="/settings" className="btn-secondary text-xs">
                    <Settings className="w-4 h-4" /> Edit Profile
                  </Link>
                ) : profile.relationship === 'friends' ? (
                  <>
                    <button onClick={handleMessage} className="btn-primary text-xs">
                      <MessageCircle className="w-4 h-4" /> Message
                    </button>
                    <button onClick={handleRemoveFriend} className="btn-secondary text-xs">
                      <UserMinus className="w-4 h-4" /> Unfriend
                    </button>
                  </>
                ) : profile.relationship === 'request_received' ? (
                  <button onClick={handleAccept} className="btn-primary text-xs">
                    <UserCheck className="w-4 h-4" /> Accept Request
                  </button>
                ) : profile.relationship === 'request_sent' ? (
                  <span className="btn-secondary text-xs cursor-default">Request Pending</span>
                ) : (
                  <>
                    {profile.allowFriendRequests && (
                      <button onClick={handleSendRequest} className="btn-primary text-xs">
                        <UserPlus className="w-4 h-4" /> Add Friend
                      </button>
                    )}
                    {profile.allowMessagesFromNonFriends && (
                      <button onClick={handleMessage} className="btn-secondary text-xs">
                        <MessageCircle className="w-4 h-4" /> Message
                      </button>
                    )}
                  </>
                )}

                {profile.relationship !== 'self' && (
                  <>
                    <button
                      onClick={() => setReportOpen(true)}
                      className="btn-secondary p-2"
                      title="Report user"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleBlock}
                      className="btn-secondary p-2 hover:text-rose-500"
                      title="Block user"
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {profile.bio && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.bio}
              </p>
            )}

            {profile.interests?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-brand-500/10 text-brand-500 dark:text-brand-300 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Public Posts (Anonymous posts are NEVER linked here!) */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold px-1">Public Discussions</h2>
            {profile.profileRestricted ? (
              <EmptyState
                icon={Lock}
                title="Private profile"
                description="This student shares their activity with friends only."
              />
            ) : posts.length === 0 ? (
              <p className="text-xs text-slate-400 px-1">
                No public posts yet. (Anonymous posts never appear on profiles.)
              </p>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onUpdated={(u) => setPosts((prev) => prev.map((p) => (p.id === u.id ? u : p)))}
                    onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
                  />
                ))}
              </div>
            )}
          </div>

          <ReportModal
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            targetType="user"
            targetId={profile.id}
            targetLabel={`@${profile.username}`}
          />
        </div>
      )}
    </AppLayout>
  );
}
