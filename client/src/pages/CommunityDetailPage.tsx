import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Globe, Lock, Plus } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import type { Community, Post } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { CreatePostModal } from '../components/posts/CreatePostModal';
import { PostCard } from '../components/posts/PostCard';
import { EmptyState, LoadingSpinner } from '../components/ui';

export function CommunityDetailPage() {
  const { slug } = useParams();
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [lockedMessage, setLockedMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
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

  return (
    <AppLayout onOpenCreatePost={() => setCreateOpen(true)}>
      <div className="space-y-4">
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-600 dark:hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All rooms & pools
        </Link>

        {loading ? (
          <LoadingSpinner />
        ) : lockedMessage ? (
          <EmptyState
            icon={Lock}
            title="Exclusive campus room"
            description={lockedMessage}
            action={
              <Link to="/communities" className="btn-primary">
                Browse Your Rooms
              </Link>
            }
          />
        ) : !community ? (
          <EmptyState icon={Plus} title="Room not found" description="This category may not exist." />
        ) : (
          <>
            <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  {community.scope === 'campus' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                      <Lock className="w-3 h-3" /> {community.allowedInstituteCode} ONLY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                      <Globe className="w-3 h-3" /> All 31 NITs
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {community.postsCount} discussions
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight">{community.name}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">{community.description}</p>
              </div>
              <button onClick={() => setCreateOpen(true)} className="btn-primary shrink-0">
                <Plus className="w-4 h-4" /> Post Here
              </button>
            </div>

            {posts.length === 0 ? (
              <EmptyState
                icon={Plus}
                title={`No posts in ${community.name} yet`}
                description="Start the very first discussion here."
                action={
                  <button onClick={() => setCreateOpen(true)} className="btn-primary">
                    Write First Post
                  </button>
                }
              />
            ) : (
              <div className="space-y-4">
                {posts.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    onUpdated={(u) => setPosts((prev) => prev.map((x) => (x.id === u.id ? u : x)))}
                    onDeleted={(id) => setPosts((prev) => prev.filter((x) => x.id !== id))}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultCategorySlug={slug}
        onCreated={(post) => setPosts((prev) => [post, ...prev])}
      />
    </AppLayout>
  );
}
