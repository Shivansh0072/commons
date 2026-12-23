import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, UserPlus, Users } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { Community, Post, PublicUser } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { PostCard } from '../components/posts/PostCard';
import { Avatar, EmptyState, LoadingSpinner, VerifiedBadge } from '../components/ui';

export function ExplorePage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [tab, setTab] = useState<'users' | 'posts' | 'communities'>('users');
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(false);

  const qParam = searchParams.get('q') || '';

  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  useEffect(() => {
    setLoading(true);
    if (tab === 'users') {
      api
        .get(`/users/search?q=${encodeURIComponent(qParam)}&limit=24`)
        .then(({ data }) => setUsers(data.users || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'posts') {
      api
        .get(`/posts?feed=popular&q=${encodeURIComponent(qParam)}&limit=20`)
        .then(({ data }) => setPosts(data.posts || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      api
        .get('/communities')
        .then(({ data }) => setCommunities(data.communities || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab, qParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  const handleAddFriend = async (receiverId: string) => {
    try {
      await api.post('/friends/requests', { receiverId });
      setUsers((prev) =>
        prev.map((u) => (u.id === receiverId ? { ...u, relationship: 'request_sent' } : u))
      );
      toast({ title: 'Friend request sent!', variant: 'success' });
    } catch (err) {
      toast({ title: 'Could not send request', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Explore NIT Commons</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Discover students by username or interests — never by real name or roll number.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search usernames, interests, or post topics..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-5">
            Search
          </button>
        </form>

        <div className="flex gap-2">
          {[
            { key: 'users', label: 'Students' },
            { key: 'posts', label: 'Discussions' },
            { key: 'communities', label: 'Communities' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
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
        ) : tab === 'users' ? (
          users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No students matched"
              description="Try a different username or interest keyword like Coding, Music, or Photography."
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {users.map((u) => (
                <div key={u.id} className="card-hover p-4 flex flex-col justify-between gap-3">
                  <Link to={`/profile/${u.username}`} className="flex items-start gap-3">
                    <Avatar name={u.displayName} src={u.avatar} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm flex items-center gap-1 flex-wrap truncate">
                        {u.displayName} <VerifiedBadge role={u.role} />
                        {u.instituteCode && (
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                            {u.instituteCode}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">@{u.username}</p>
                      {u.bio && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {u.bio}
                        </p>
                      )}
                      {u.department && (
                        <p className="text-[11px] text-slate-400 mt-1 truncate">
                          {u.department} {u.academicYear ? `• ${u.academicYear}` : ''}
                        </p>
                      )}
                    </div>
                  </Link>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                    <div className="flex flex-wrap gap-1 overflow-hidden max-h-6">
                      {u.interests.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {u.relationship === 'friends' ? (
                      <Link to={`/profile/${u.username}`} className="btn-secondary py-1 px-3 text-xs">
                        Friends
                      </Link>
                    ) : u.relationship === 'request_sent' ? (
                      <span className="text-xs text-slate-400 font-medium px-2">Pending</span>
                    ) : u.allowFriendRequests ? (
                      <button
                        onClick={() => handleAddFriend(u.id)}
                        className="btn-primary py-1.5 px-3 text-xs shrink-0"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Add
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === 'posts' ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
              />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {communities.map((c) => (
              <Link key={c.id} to={`/community/${c.slug}`} className="card-hover p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: `${c.color}20`, color: c.color }}
                  >
                    {c.name}
                  </span>
                  <span className="text-xs text-slate-400">{c.postsCount} posts</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{c.description}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
