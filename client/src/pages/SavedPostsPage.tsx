import React, { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { api } from '../services/api';
import type { Post } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { PostCard } from '../components/posts/PostCard';
import { EmptyState, LoadingSpinner } from '../components/ui';

export function SavedPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/posts?feed=saved&limit=40')
      .then(({ data }) => setPosts(data.posts || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Saved Posts</h1>
        {loading ? (
          <LoadingSpinner />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            description="Bookmark helpful placement guides, notes, or discussions to read them again anytime."
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) => {
                  if (!updated.isSaved) {
                    setPosts((prev) => prev.filter((p) => p.id !== updated.id));
                  } else {
                    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
