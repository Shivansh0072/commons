import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Lock, MessageCircle, Plus, Tag, UserMinus, UserPlus, Users, X } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import type { FriendRequestItem, PublicUser } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Avatar, EmptyState, LoadingSpinner, VerifiedBadge } from '../components/ui';

type TabKey = 'friends' | 'incoming' | 'sent' | 'suggestions' | 'blocked';

export function FriendsPage() {
  const navigate = useNavigate();
  const { onlineUsers } = useSocket();
  const { toast } = useToast();

  const [tab, setTab] = useState<TabKey>('friends');
  const [friends, setFriends] = useState<PublicUser[]>([]);
  const [availableLabels, setAvailableLabels] = useState<string[]>([
    'Bestie',
    'Close Friends',
    'Friends',
    'Acquaintances',
  ]);
  const [labelFilter, setLabelFilter] = useState('All');
  const [customLabelInput, setCustomLabelInput] = useState('');
  const [incoming, setIncoming] = useState<FriendRequestItem[]>([]);
  const [sent, setSent] = useState<FriendRequestItem[]>([]);
  const [suggestions, setSuggestions] = useState<PublicUser[]>([]);
  const [blocked, setBlocked] = useState<Array<{ id: string; username: string; displayName: string; avatar: string }>>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [friendsRes, incRes, sentRes, sugRes, blkRes] = await Promise.all([
        api.get('/friends'),
        api.get('/friends/requests/incoming'),
        api.get('/friends/requests/sent'),
        api.get('/users/suggestions?limit=12'),
        api.get('/users/blocked'),
      ]);
      setFriends(friendsRes.data.friends || []);
      if (friendsRes.data.availableLabels?.length) {
        setAvailableLabels(friendsRes.data.availableLabels);
      }
      setIncoming(incRes.data.requests || []);
      setSent(sentRes.data.requests || []);
      setSuggestions(sugRes.data.suggestions || []);
      setBlocked(blkRes.data.blockedUsers || []);
    } catch (err) {
      toast({ title: 'Could not load friends', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLabelChange = async (friendId: string, label: string) => {
    try {
      await api.patch(`/friends/${friendId}/label`, { label });
      setFriends((prev) =>
        prev.map((f) => (f.id === friendId ? { ...f, personalLabel: label || 'Friends' } : f))
      );
      if (label && !availableLabels.includes(label)) {
        setAvailableLabels((prev) => [...prev, label]);
      }
      toast({ title: 'Private category updated', description: 'Only you can see this label.', variant: 'success' });
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleAddCustomLabel = () => {
    const trimmed = customLabelInput.trim();
    if (!trimmed) return;
    if (!availableLabels.includes(trimmed)) {
      setAvailableLabels((prev) => [...prev, trimmed]);
    }
    setCustomLabelInput('');
    toast({ title: `Label "${trimmed}" added`, description: 'Assign it to any friend from the dropdown.', variant: 'success' });
  };

  const handleMessage = async (friendId: string) => {
    try {
      const { data } = await api.post('/conversations', { participantId: friendId });
      navigate(`/messages/${data.conversation.id}`);
    } catch (err) {
      toast({ title: 'Cannot start chat', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleAccept = async (reqId: string) => {
    await api.post(`/friends/requests/${reqId}/accept`);
    toast({ title: 'Friend request accepted!', variant: 'success' });
    loadAll();
  };

  const handleReject = async (reqId: string) => {
    await api.post(`/friends/requests/${reqId}/reject`);
    toast({ title: 'Request rejected' });
    loadAll();
  };

  const handleCancel = async (reqId: string) => {
    await api.delete(`/friends/requests/${reqId}`);
    toast({ title: 'Request cancelled' });
    loadAll();
  };

  const handleRemoveFriend = async (friendId: string, username: string) => {
    if (!window.confirm(`Remove @${username} from friends?`)) return;
    await api.delete(`/friends/${friendId}`);
    toast({ title: 'Friend removed' });
    loadAll();
  };

  const handleSendRequest = async (receiverId: string) => {
    try {
      await api.post('/friends/requests', { receiverId });
      toast({ title: 'Friend request sent!', variant: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleUnblock = async (userId: string) => {
    await api.delete(`/users/${userId}/block`);
    toast({ title: 'User unblocked', variant: 'success' });
    loadAll();
  };

  const filteredFriends =
    labelFilter === 'All'
      ? friends
      : friends.filter((f) => (f.personalLabel || 'Friends') === labelFilter);

  return (
    <AppLayout fullWidth>
      <div className="max-w-4xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-brand-500" /> Friends
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Lock className="w-3.5 h-3.5" /> Personal labels (like Bestie or Close Friends) are strictly private to you.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { key: 'friends', label: `All Friends (${friends.length})` },
            { key: 'incoming', label: `Requests (${incoming.length})` },
            { key: 'sent', label: `Sent (${sent.length})` },
            { key: 'suggestions', label: 'Suggestions' },
            { key: 'blocked', label: `Blocked (${blocked.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as TabKey)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${
                tab === t.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : tab === 'friends' ? (
          <div className="space-y-4">
            {/* Private Label Filters + Custom Label Creator */}
            <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['All', ...availableLabels].map((lbl) => (
                  <button
                    key={lbl}
                    onClick={() => setLabelFilter(lbl)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      labelFilter === lbl
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Tag className="w-3 h-3" /> {lbl}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customLabelInput}
                  onChange={(e) => setCustomLabelInput(e.target.value)}
                  placeholder="New label..."
                  maxLength={24}
                  className="input-field py-1.5 px-3 text-xs w-32"
                />
                <button onClick={handleAddCustomLabel} className="btn-secondary py-1.5 px-2.5 text-xs">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {filteredFriends.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No friends in this category"
                description="Explore campus profiles to connect with verified NITH students."
                action={
                  <Link to="/explore" className="btn-primary">
                    Discover Students
                  </Link>
                }
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-3.5">
                {filteredFriends.map((f) => (
                  <div key={f.id} className="card p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <Link to={`/profile/${f.username}`} className="flex items-center gap-3 min-w-0">
                        <Avatar
                          name={f.displayName}
                          src={f.avatar}
                          size="md"
                          isOnline={f.showOnlineStatus && onlineUsers.has(f.id)}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm flex items-center gap-1 truncate">
                            {f.displayName} <VerifiedBadge role={f.role} />
                          </p>
                          <p className="text-xs text-slate-400">@{f.username}</p>
                        </div>
                      </Link>
                      <button
                        onClick={() => handleMessage(f.id)}
                        className="btn-primary py-1.5 px-3 text-xs shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Chat
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                      <div className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-violet-400" />
                        <select
                          value={f.personalLabel || 'Friends'}
                          onChange={(e) => handleLabelChange(f.id, e.target.value)}
                          className="bg-transparent text-xs font-medium text-violet-400 focus:outline-none cursor-pointer"
                          title="Private category (only visible to you)"
                        >
                          {availableLabels.map((lbl) => (
                            <option key={lbl} value={lbl} className="bg-slate-900 text-white">
                              {lbl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={() => handleRemoveFriend(f.id, f.username)}
                        className="text-xs text-slate-400 hover:text-rose-500 inline-flex items-center gap-1"
                      >
                        <UserMinus className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === 'incoming' ? (
          incoming.length === 0 ? (
            <EmptyState icon={Users} title="No incoming requests" description="You’re all caught up!" />
          ) : (
            <div className="space-y-3">
              {incoming.map((r) => (
                <div key={r.id} className="card p-4 flex items-center justify-between gap-3">
                  <Link to={`/profile/${r.user.username}`} className="flex items-center gap-3 min-w-0">
                    <Avatar name={r.user.displayName} src={r.user.avatar} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm flex items-center gap-1">
                        {r.user.displayName} <VerifiedBadge role={r.user.role} />
                      </p>
                      <p className="text-xs text-slate-400">@{r.user.username}</p>
                    </div>
                  </Link>
                  <div className="flex gap-2">
                    <button onClick={() => handleAccept(r.id)} className="btn-primary py-1.5 px-3 text-xs">
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button onClick={() => handleReject(r.id)} className="btn-secondary py-1.5 px-3 text-xs">
                      <X className="w-3.5 h-3.5" /> Ignore
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === 'sent' ? (
          sent.length === 0 ? (
            <EmptyState icon={Users} title="No sent requests" description="Requests you send will show up here until accepted." />
          ) : (
            <div className="space-y-3">
              {sent.map((r) => (
                <div key={r.id} className="card p-4 flex items-center justify-between gap-3">
                  <Link to={`/profile/${r.user.username}`} className="flex items-center gap-3">
                    <Avatar name={r.user.displayName} src={r.user.avatar} size="md" />
                    <div>
                      <p className="font-semibold text-sm">{r.user.displayName}</p>
                      <p className="text-xs text-slate-400">@{r.user.username}</p>
                    </div>
                  </Link>
                  <button onClick={() => handleCancel(r.id)} className="btn-secondary py-1.5 px-3 text-xs">
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )
        ) : tab === 'suggestions' ? (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {suggestions.map((s) => (
              <div key={s.id} className="card p-4 flex items-center justify-between gap-3">
                <Link to={`/profile/${s.username}`} className="flex items-center gap-3 min-w-0">
                  <Avatar name={s.displayName} src={s.avatar} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">@{s.username}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {s.sharedInterests?.length
                        ? `Shared: ${s.sharedInterests.slice(0, 2).join(', ')}`
                        : s.department || 'Verified student'}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={() => handleSendRequest(s.id)}
                  className="btn-primary py-1.5 px-3 text-xs shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            ))}
          </div>
        ) : blocked.length === 0 ? (
          <EmptyState icon={Users} title="No blocked users" description="Anyone you block will appear here." />
        ) : (
          <div className="space-y-3">
            {blocked.map((b) => (
              <div key={b.id} className="card p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={b.displayName} src={b.avatar} size="sm" />
                  <div>
                    <p className="text-sm font-semibold">{b.displayName}</p>
                    <p className="text-xs text-slate-400">@{b.username}</p>
                  </div>
                </div>
                <button onClick={() => handleUnblock(b.id)} className="btn-secondary py-1.5 px-3 text-xs">
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
