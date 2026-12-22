import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { api } from '../services/api';
import type { Community, Post } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { CreatePostModal } from '../components/posts/CreatePostModal';
import { PostCard } from '../components/posts/PostCard';
import { EmptyState, LoadingSpinner } from '../components/ui';

export function CommunityDetailPage() {
  const { slug } = useParams();
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([
      api.get(`/communities/${slug}`),
      api.get(`/posts?category=${encodeURIComponent(slug)}&limit=25`),
    ])
      .then(([commRes, postsRes]) => {
        setCommunity(commRes.data.community);
        setPosts(postsRes.data.posts || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <AppLayout onOpenCreatePost={() => setCreateOpen(true)}>
      <div className="space-y-4">
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-brand-500"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All communities
        </Link>

        {loading ? (
          <LoadingSpinner />
        ) : !community ? (
          <EmptyState icon={Plus} title="Community not found" description="This category may not exist." />
        ) : (
          <>
            <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span
                  className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${community.color}22`, color: community.color }}
                >
                  {community.postsCount} discussions
                </span>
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
                description="Start the very first discussion in this community."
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
