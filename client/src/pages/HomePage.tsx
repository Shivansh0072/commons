import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Ghost, Plus, TrendingUp, Users } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Post, PublicUser } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { CreatePostModal } from '../components/posts/CreatePostModal';
import { PostCard } from '../components/posts/PostCard';
import { Avatar, EmptyState, PostSkeleton, VerifiedBadge } from '../components/ui';

export function HomePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [feed, setFeed] = useState<'latest' | 'trending' | 'popular' | 'friends'>('latest');
  const [sort, setSort] = useState<'latest' | 'popular' | 'discussed' | 'active'>('latest');
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const [trending, setTrending] = useState<
    Array<{ id: string; title: string; score: number; commentsCount: number; category: { name: string; slug: string; color: string } | null }>
  >([]);
  const [popularCommunities, setPopularCommunities] = useState<
    Array<{ id: string; name: string; slug: string; color: string; postsCount: number }>
  >([]);
  const [suggestions, setSuggestions] = useState<PublicUser[]>([]);

  const loadPosts = useCallback(
    async (targetPage = 1, append = false) => {
      if (!append) setLoading(true);
      try {
        const { data } = await api.get<{
          posts: Post[];
          pagination: { hasMore: boolean };
        }>(`/posts?feed=${feed}&sort=${feed === 'latest' ? sort : feed}&page=${targetPage}&limit=12`);
        setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
        setHasMore(data.pagination.hasMore);
        setPage(targetPage);
      } catch (err) {
        toast({ title: 'Could not load feed', description: extractErrorMessage(err), variant: 'error' });
      } finally {
        setLoading(false);
      }
    },
    [feed, sort, toast]
  );

  useEffect(() => {
    loadPosts(1, false);
  }, [loadPosts]);

  useEffect(() => {
    api
      .get('/posts/trending')
      .then(({ data }) => {
        setTrending(data.trendingPosts || []);
        setPopularCommunities(data.popularCommunities || []);
      })
      .catch(() => {});
    api
      .get('/users/suggestions?limit=4')
      .then(({ data }) => setSuggestions(data.suggestions || []))
      .catch(() => {});
  }, []);

  const handleAddFriend = async (receiverId: string) => {
    try {
      await api.post('/friends/requests', { receiverId });
      setSuggestions((prev) => prev.filter((u) => u.id !== receiverId));
      toast({ title: 'Friend request sent!', variant: 'success' });
    } catch (err) {
      toast({ title: 'Request failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const rightSidebar = (
    <>
      {/* Trending Discussions */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="p-1.5 rounded-lg bg-[#FF4500]/12 text-[#EA580C] dark:text-[#FB923C]">
            <TrendingUp className="w-4 h-4" />
          </span>
          Trending Across NITs
        </div>
        {trending.length === 0 ? (
          <p className="text-xs text-slate-400">Start posting to see trending threads.</p>
        ) : (
          <div className="space-y-3">
            {trending.map((t, idx) => (
              <Link
                key={t.id}
                to={`/post/${t.id}`}
                className="flex items-start gap-2.5 group p-1.5 -mx-1.5 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/[0.05] transition-colors"
              >
                <span className="text-xs font-extrabold text-[#2563EB] dark:text-[#60A5FA] min-w-[20px] pt-0.5">
                  #{idx + 1}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold line-clamp-2 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                    {t.title}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {t.category?.name} • {t.score} pts • {t.commentsCount} replies
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Popular Communities */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">Communities</span>
          <Link to="/communities" className="text-xs text-brand-500 hover:underline">
            See all
          </Link>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {popularCommunities.map((c) => (
            <Link
              key={c.id}
              to={`/community/${c.slug}`}
              className="text-xs font-medium px-2.5 py-1 rounded-full transition-opacity hover:opacity-80"
              style={{ backgroundColor: `${c.color}20`, color: c.color }}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Friend Suggestions */}
      {suggestions.length > 0 && (
        <div className="card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-500" /> Students to Know
            </span>
            <Link to="/explore" className="text-xs text-brand-500 hover:underline">
              Explore
            </Link>
          </div>
          <div className="space-y-3">
            {suggestions.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2">
                <Link to={`/profile/${s.username}`} className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={s.displayName} src={s.avatar} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate flex items-center gap-1">
                      @{s.username} <VerifiedBadge role={s.role} />
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {s.sharedInterests?.length
                        ? `Shares ${s.sharedInterests.slice(0, 2).join(', ')}`
                        : s.instituteName || s.department || 'Verified NIT student'}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={() => handleAddFriend(s.id)}
                  className="btn-secondary py-1 px-2.5 text-[11px] rounded-lg shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <AppLayout rightSidebar={rightSidebar} onOpenCreatePost={() => setCreateOpen(true)}>
      <div className="space-y-4">
        {/* Quick Composer Bar with Instagram-style story ring avatar */}
        <button
          onClick={() => setCreateOpen(true)}
          className="w-full card-hover p-4 flex items-center gap-3 text-left border-l-4 border-l-[#2563EB]"
        >
          <span className="story-ring">
            <Avatar name={user?.displayName || user?.username || 'N'} src={user?.avatar} size="md" />
          </span>
          <div className="flex-1 rounded-full bg-[#EEF2F7] dark:bg-white/[0.06] px-4 py-2.5 text-sm text-slate-500 dark:text-slate-400">
            Share something with campus — or post anonymously...
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-300 bg-purple-500/12 border border-purple-500/20 px-3 py-1.5 rounded-full">
            <Ghost className="w-3.5 h-3.5" /> Anon
          </span>
        </button>

        {/* Feed Tabs (iOS Sliding Segmented Control) & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-full glass overflow-x-auto max-w-full">
            {[
              { key: 'latest', label: 'Latest' },
              { key: 'trending', label: 'Trending', icon: Flame },
              { key: 'popular', label: 'Popular' },
              { key: 'friends', label: 'Friends' },
            ].map((tab) => {
              const active = feed === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setFeed(tab.key as typeof feed)}
                  className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                    active ? 'text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-feed-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#2563EB] shadow-[0_3px_12px_rgba(37,99,235,0.35)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {feed === 'latest' && (
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="rounded-full glass px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            >
              <option value="latest" className="bg-slate-900 text-white">Newest first</option>
              <option value="popular" className="bg-slate-900 text-white">Most upvoted</option>
              <option value="discussed" className="bg-slate-900 text-white">Most discussed</option>
              <option value="active" className="bg-slate-900 text-white">Recently active</option>
            </select>
          )}
        </div>

        {/* Feed Stream */}
        {loading ? (
          <div className="space-y-4">
            <PostSkeleton />
            <PostSkeleton />
            <PostSkeleton />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Ghost}
            title="Quiet on campus right now"
            description={
              feed === 'friends'
                ? 'Your friends haven’t published public posts yet. Anonymous posts stay hidden from friend feeds!'
                : 'Be the first to spark a conversation in this feed.'
            }
            action={
              <button onClick={() => setCreateOpen(true)} className="btn-primary">
                <Plus className="w-4 h-4" /> Create First Post
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onDeleted={(postId) =>
                  setPosts((prev) => prev.filter((p) => p.id !== postId))
                }
              />
            ))}
            {hasMore && (
              <button
                onClick={() => loadPosts(page + 1, true)}
                className="btn-secondary w-full"
              >
                Load more discussions
              </button>
            )}
          </div>
        )}
      </div>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(post) => setPosts((prev) => [post, ...prev])}
      />
    </AppLayout>
  );
}
