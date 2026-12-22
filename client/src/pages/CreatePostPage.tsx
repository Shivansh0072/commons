import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { CreatePostForm } from '../components/posts/CreatePostModal';

export function CreatePostPage() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create a Post</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Post under your chosen username or switch to Anonymous NITHian.
          </p>
        </div>
        <div className="card p-6">
          <CreatePostForm
            onCancel={() => navigate(-1)}
            onSuccess={(post) => navigate(`/post/${post.id}`)}
          />
        </div>
      </div>
    </AppLayout>
  );
}
