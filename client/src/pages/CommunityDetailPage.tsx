import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Globe, Lock, LogOut, Plus, ShieldAlert, Trash2, UserPlus, Users } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Community, Post, PublicUser } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { CreatePostModal } from '../components/posts/CreatePostModal';
import { PostCard } from '../components/posts/PostCard';
import { Avatar, EmptyState, LoadingSpinner, Modal } from '../components/ui';

export function CommunityDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [lockedMessage, setLockedMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [friends, setFriends] = useState<PublicUser[]>([]);
  const [invitingId, setInvitingId] = useState<string | null>(null);

  const loadRoom = useCallback(() => {
    if (!slug) return;
    setLoading(true);
    setLockedMessage('');
    Promise.all([
      api.get(`/communities/${slug}`),
      api.get(`/posts?category=${encodeURIComponent(slug)}&limit=25`),
    ])
      .then(([commRes, postsRes]) => {
        setCommunity(commRes.data.community);
        setPosts(postsRes.data.posts || []);
      })
      .catch((err) => {
        setCommunity(null);
        setLockedMessage(extractErrorMessage(err, 'This room is restricted or unavailable.'));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    loadRoom();
  }, [loadRoom]);

  const openInviteModal = async () => {
    setInviteOpen(true);
    try {
      const { data } = await api.get('/friends');
      setFriends(data.friends || []);
    } catch {
      setFriends([]);
    }
  };

  const handleInvite = async (inviteeId: string) => {
    if (!slug) return;
    setInvitingId(inviteeId);
    try {
      const { data } = await api.post(`/communities/${slug}/invite`, { inviteeId });
      toast({ title: data.message, variant: 'success' });
    } catch (err) {
      toast({ title: 'Could not invite', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setInvitingId(null);
    }
  };

  const handleVoteRemove = async (targetUserId: string, targetUsername: string) => {
    if (!slug || !community) return;
    const reason = window.prompt(
      `Vote to remove @${targetUsername} from ${community.name} (20% of members triggers removal + 3-day ban).\nOptional reason:`
    );
    if (reason === null) return;
    try {
      const { data } = await api.post(`/communities/${slug}/vote-remove`, {
        targetUserId,
        reason: reason.trim(),
      });
      toast({
        title: data.removed ? 'Member removed (3-day ban)' : 'Vote recorded',
        description: data.message,
        variant: data.removed ? 'success' : 'info',
      });
      loadRoom();
    } catch (err) {
      toast({ title: 'Vote failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleLeaveOrDelete = async () => {
    if (!community || !slug) return;
    const isDelete = community.scope === 'personal' && community.isOwner;
    if (!window.confirm(isDelete ? `Delete "${community.name}" permanently?` : `Leave "${community.name}"?`)) {
      return;
    }
    try {
      const { data } = await api.delete(`/communities/${slug}/membership`);
      toast({ title: data.message, variant: 'success' });
      navigate('/communities');
    } catch (err) {
      toast({ title: 'Action failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppLayout onOpenCreatePost={() => setCreateOpen(true)}>
      <div className="space-y-4">
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-600 dark:hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All rooms
        </Link>

        {loading ? (
          <LoadingSpinner />
        ) : lockedMessage ? (
          <EmptyState
            icon={Lock}
            title="Private room"
            description={lockedMessage}
            action={
              <Link to="/communities" className="btn-primary">
                Back to Your Rooms
              </Link>
            }
          />
        ) : !community ? (
          <EmptyState icon={Plus} title="Room not found" description="This room may have been deleted." />
        ) : (
          <>
            <div className="card p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {community.scope === 'personal' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                        <Users className="w-3 h-3" /> Personal Room ({community.membersCount}/{community.maxMembers})
                      </span>
                    ) : community.scope === 'campus' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        <Lock className="w-3 h-3" /> {community.allowedInstituteCode} {community.isGuest ? '· GUEST' : 'ONLY'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-500/12 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                        <Globe className="w-3 h-3" /> All 31 NITs
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{community.postsCount} discussions</span>
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">{community.name}</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{community.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {community.canInvite && (
                    <button onClick={openInviteModal} className="btn-secondary text-xs py-2">
                      <UserPlus className="w-4 h-4" /> Invite Friend
                    </button>
                  )}
                  <button onClick={() => setCreateOpen(true)} className="btn-primary text-xs py-2">
                    <Plus className="w-4 h-4" /> Post Here
                  </button>
                  {(community.scope === 'personal' || community.isGuest) && (
                    <button
                      onClick={handleLeaveOrDelete}
                      className="btn-secondary text-xs p-2 text-rose-500 hover:bg-rose-500/10"
                      title={community.isOwner ? 'Delete room' : 'Leave room'}
                    >
                      {community.isOwner ? <Trash2 className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Member avatars preview + 20% Vote-to-Remove control for Campus guests & Personal rooms */}
              {community.members && community.members.length > 0 && (
                <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-medium text-slate-400">
                      {community.scope === 'campus' ? 'Invited guests:' : 'Members:'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      ≥20% vote ({community.kickThreshold || 1} of {community.totalEligibleMembers || community.members.length}) removes a member for 3 days
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {community.members.map((m) => (
                      <div
                        key={m.id}
                        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-xs font-medium"
                      >
                        <Link
                          to={`/profile/${m.username}`}
                          className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                        >
                          <Avatar name={m.displayName} src={m.avatar} size="xs" />
                          @{m.username}
                          {m.instituteCode && (
                            <span className="text-[10px] font-mono text-slate-400">{m.instituteCode}</span>
                          )}
                        </Link>
                        {m.id !== user?.id && (
                          <button
                            onClick={() => handleVoteRemove(m.id, m.username)}
                            className={`ml-0.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                              m.hasMyKickVote
                                ? 'bg-rose-500/20 text-rose-500'
                                : 'text-slate-400 hover:bg-rose-500/15 hover:text-rose-500'
                            }`}
                            title={`Vote to remove @${m.username} (20% = 3-day room ban)`}
                          >
                            <ShieldAlert className="w-3 h-3" />
                            {m.kickVotes ? `${m.kickVotes}` : 'Report'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {posts.length === 0 ? (
              <EmptyState
                icon={Plus}
                title={`No posts in ${community.name} yet`}
                description="Start the very first conversation in this room."
                action={
                  <button onClick={() => setCreateOpen(true)} className="btn-primary">
                    Write First Post
                  </button>
                }
              />
            ) : (
              <div className="space-y-4">
                {posts.map((p) => (
                  <div key={p.id} className="space-y-1.5">
                    <PostCard
                      post={p}
                      onUpdated={(u) => setPosts((prev) => prev.map((x) => (x.id === u.id ? u : x)))}
                      onDeleted={(id) => setPosts((prev) => prev.filter((x) => x.id !== id))}
                    />
                    {(community.scope === 'campus' || community.scope === 'personal') &&
                      !p.isOwner &&
                      !p.isAnonymous &&
                      p.author.id && (
                        <div className="flex justify-end pr-2">
                          <button
                            onClick={() => handleVoteRemove(p.author.id!, p.author.username || 'member')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" /> Vote remove @{p.author.username} from room (20% = 3-day ban)
                          </button>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Invite Friend Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite a friend to ${community?.name || 'room'}`}
      >
        {friends.length === 0 ? (
          <p className="text-sm text-slate-500">
            Add friends from Explore first — then invite them from any NIT right here!
          </p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {friends.map((f) => {
              const alreadyIn = community?.members?.some((m) => m.id === f.id);
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-white/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={f.displayName} src={f.avatar} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">@{f.username}</p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {f.instituteCode || 'NIT Student'}
                      </p>
                    </div>
                  </div>
                  {alreadyIn ? (
                    <span className="text-xs text-emerald-500 font-medium px-2">Member</span>
                  ) : (
                    <button
                      onClick={() => handleInvite(f.id)}
                      disabled={invitingId === f.id}
                      className="btn-primary py-1.5 px-3 text-xs shrink-0"
                    >
                      {invitingId === f.id ? 'Sending...' : 'Invite'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultCategorySlug={slug}
        onCreated={(post) => setPosts((prev) => [post, ...prev])}
      />
    </AppLayout>
  );
}
