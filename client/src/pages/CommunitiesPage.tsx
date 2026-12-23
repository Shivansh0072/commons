import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Check, Globe, Lock, Plus, Users, X } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { Community, PublicUser, RoomInviteItem } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Avatar, EmptyState, LoadingSpinner, Modal } from '../components/ui';

const ROOM_COLORS = ['#0ea5e9', '#2563eb', '#10b981', '#d97706', '#e11d48', '#6366f1'];

export function CommunitiesPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [communities, setCommunities] = useState<Community[]>([]);
  const [invites, setInvites] = useState<RoomInviteItem[]>([]);
  const [friends, setFriends] = useState<PublicUser[]>([]);
  const [myCampusCode, setMyCampusCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomColor, setRoomColor] = useState(ROOM_COLORS[0]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [commRes, invRes, frRes] = await Promise.all([
        api.get('/communities'),
        api.get('/communities/invites').catch(() => ({ data: { invites: [] } })),
        api.get('/friends').catch(() => ({ data: { friends: [] } })),
      ]);
      setCommunities(commRes.data.communities || []);
      setMyCampusCode(commRes.data.myCampusCode || null);
      setInvites(invRes.data.invites || []);
      setFriends(frRes.data.friends || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAcceptInvite = async (inviteId: string) => {
    try {
      const { data } = await api.post(`/communities/invites/${inviteId}/accept`);
      toast({ title: data.message, variant: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Could not accept', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleRejectInvite = async (inviteId: string) => {
    await api.post(`/communities/invites/${inviteId}/reject`);
    toast({ title: 'Invite declined' });
    setInvites((prev) => prev.filter((i) => i.id !== inviteId));
  };

  const toggleFriend = (id: string) => {
    setSelectedFriends((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreatePersonalRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/communities/personal', {
        name: roomName.trim(),
        description: roomDesc.trim(),
        color: roomColor,
        inviteUserIds: selectedFriends,
      });
      toast({ title: data.message, variant: 'success' });
      setCreateOpen(false);
      setRoomName('');
      setRoomDesc('');
      setSelectedFriends([]);
      navigate(`/community/${data.community.slug}`);
    } catch (err) {
      toast({ title: 'Create failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const myCampusRoom = communities.find(
    (c) => c.scope === 'campus' && c.canAccess && c.allowedInstituteCode === myCampusCode
  );
  const personalRooms = communities.filter((c) => c.scope === 'personal');
  const guestCampusRooms = communities.filter((c) => c.scope === 'campus' && c.isGuest);
  const commonPools = communities.filter((c) => c.scope === 'common' || !c.scope);
  const otherCampusRooms = communities.filter((c) => c.scope === 'campus' && !c.canAccess);

  return (
    <AppLayout fullWidth>
      <div className="max-w-5xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Rooms</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Private personal rooms for friends, your exclusive NIT room (invite outside friends too!), and open inter-NIT pools.
            </p>
          </div>
          <button onClick={() => setCreateOpen(true)} className="btn-primary text-xs shrink-0">
            <Plus className="w-4 h-4" /> Create Personal Room
          </button>
        </div>

        {/* Pending Room Invitations Banner */}
        {invites.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Pending Room Invites ({invites.length})
            </h2>
            <div className="space-y-2.5">
              {invites.map((inv) => (
                <div
                  key={inv.id}
                  className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-500/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={inv.inviter.displayName} src={inv.inviter.avatar} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{inv.room.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Invited by @{inv.inviter.username}
                        {inv.inviter.instituteCode ? ` (${inv.inviter.instituteCode})` : ''} •{' '}
                        {inv.room.scope === 'campus' ? 'Guest Campus Access' : 'Personal Friend Room'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAcceptInvite(inv.id)}
                      className="btn-primary py-1.5 px-3.5 text-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Join Room
                    </button>
                    <button
                      onClick={() => handleRejectInvite(inv.id)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* 1. Personal Friend Rooms */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Personal Friend Rooms ({personalRooms.length})
                </h2>
              </div>
              {personalRooms.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No personal rooms yet"
                  description="Create a private room for 5–6 friends from your NIT or any other NIT in India."
                  action={
                    <button onClick={() => setCreateOpen(true)} className="btn-primary text-xs">
                      <Plus className="w-4 h-4" /> Create Personal Room
                    </button>
                  }
                />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {personalRooms.map((r) => (
                    <Link
                      key={r.id}
                      to={`/community/${r.slug}`}
                      className="card-hover p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: r.color || '#0ea5e9' }}
                          >
                            {r.name.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {r.membersCount || 1}/{r.maxMembers || 25} members
                          </span>
                        </div>
                        <h3 className="font-bold text-base">{r.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {r.description}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                        Open room →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* 2. My Exclusive Campus Room (+ any Guest Campus Rooms) */}
            {(myCampusRoom || guestCampusRooms.length > 0) && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Campus Rooms
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {myCampusRoom && (
                    <Link
                      to={`/community/${myCampusRoom.slug}`}
                      className="card-hover p-5 space-y-2 border-sky-500/25"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                          {myCampusRoom.allowedInstituteCode} · YOUR CAMPUS
                        </span>
                        <span className="text-xs text-slate-400">{myCampusRoom.postsCount} posts</span>
                      </div>
                      <h3 className="text-lg font-bold">{myCampusRoom.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Invite friends from other NITs inside this room!
                      </p>
                    </Link>
                  )}

                  {guestCampusRooms.map((g) => (
                    <Link
                      key={g.id}
                      to={`/community/${g.slug}`}
                      className="card-hover p-5 space-y-2 border-emerald-500/25"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          {g.allowedInstituteCode} · GUEST ACCESS
                        </span>
                        <span className="text-xs text-slate-400">{g.postsCount} posts</span>
                      </div>
                      <h3 className="text-lg font-bold">{g.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        You were invited here by a friend from {g.allowedInstituteCode}.
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 3. Open Inter-NIT Common Pools */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Inter-NIT Common Pools (All 31 NITs)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {commonPools.map((c) => (
                  <Link
                    key={c.id}
                    to={`/community/${c.slug}`}
                    className="card-hover p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border border-black/5 dark:border-white/10"
                          style={{ backgroundColor: `${c.color}1E`, color: c.color }}
                        >
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs text-slate-400">{c.postsCount} posts</span>
                      </div>
                      <h3 className="font-bold text-base">{c.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {c.description}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                      Open pool →
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* 4. Locked NIT Rooms */}
            {otherCampusRooms.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-slate-400" />
                  Other NIT Rooms ({otherCampusRooms.length} — Ask a friend to invite you!)
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {otherCampusRooms.map((c) => (
                    <div key={c.id} className="card p-4 flex items-center justify-between gap-3 opacity-75">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{c.name}</p>
                        <p className="text-[11px] font-mono text-slate-400">
                          {c.allowedInstituteCode} email or friend invite
                        </p>
                      </div>
                      <span className="p-2 rounded-xl bg-slate-500/10 text-slate-400 shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Create Personal Room Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a personal room"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreatePersonalRoom} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Room Name</label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="e.g. Late Night Coders, Chai Gang, Nimbus Squad"
              className="input-field"
              minLength={2}
              maxLength={40}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Description (optional)</label>
            <textarea
              value={roomDesc}
              onChange={(e) => setRoomDesc(e.target.value)}
              rows={2}
              maxLength={200}
              placeholder="What's this room for?"
              className="input-field resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Room Color</label>
            <div className="flex gap-2">
              {ROOM_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setRoomColor(hex)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    roomColor === hex ? 'scale-110 ring-2 ring-offset-2 ring-sky-500' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">
              Invite Friends (from your NIT or any other NIT)
            </label>
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400">
                You can create the room now and invite friends anytime once you connect!
              </p>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {friends.map((f) => {
                  const checked = selectedFriends.includes(f.id);
                  return (
                    <label
                      key={f.id}
                      className={`flex items-center justify-between gap-2 p-2 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-sky-500/10 border-sky-500/40'
                          : 'border-slate-200 dark:border-white/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={f.displayName} src={f.avatar} size="xs" />
                        <span className="text-xs font-semibold truncate">@{f.username}</span>
                        {f.instituteCode && (
                          <span className="text-[10px] font-mono text-slate-400">{f.instituteCode}</span>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFriend(f.id)}
                        className="accent-sky-600 rounded"
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={creating} className="btn-primary">
              {creating ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
