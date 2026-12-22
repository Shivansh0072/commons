import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ghost, MessageSquare } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { CommentItem, Post } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { CommentThread } from '../components/posts/CommentThread';
import { PostCard } from '../components/posts/PostCard';
import { EmptyState, LoadingSpinner } from '../components/ui';

export function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!postId) return;
    try {
      const [postRes, commentsRes] = await Promise.all([
        api.get(`/posts/${postId}`),
        api.get(`/posts/${postId}/comments`),
      ]);
      setPost(postRes.data.post);
      setComments(commentsRes.data.comments || []);
    } catch {
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postId || !newComment.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/posts/${postId}/comments`, {
        content: newComment,
        isAnonymous,
      });
      setNewComment('');
      toast({ title: 'Comment posted!', variant: 'success' });
      loadData();
    } catch (err) {
      toast({ title: 'Comment failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <Link
          to="/home"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-brand-500"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to feed
        </Link>

        {loading ? (
          <LoadingSpinner />
        ) : !post ? (
          <EmptyState
            icon={MessageSquare}
            title="Post not found"
            description="This discussion may have been deleted or removed."
          />
        ) : (
          <>
            <PostCard
              post={post}
              expanded
              onUpdated={setPost}
              onDeleted={() => navigate('/home')}
            />

            {/* Comment Composer */}
            <form onSubmit={handleAddComment} className="card p-4 space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="Join the discussion thoughtfully..."
                className="input-field resize-none"
                required
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded accent-violet-500"
                  />
                  <Ghost className="w-3.5 h-3.5 text-violet-400" />
                  Comment as Anonymous NITHian
                </label>
                <button type="submit" disabled={submitting} className="btn-primary py-2 px-4 text-xs">
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>

            {/* Thread */}
            <div className="space-y-3">
              <h2 className="text-sm font-bold px-1">
                Comments ({post.commentsCount})
              </h2>
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400 px-1">No comments yet. Be the first to reply!</p>
              ) : (
                <CommentThread comments={comments} postId={post.id} onRefresh={loadData} />
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
