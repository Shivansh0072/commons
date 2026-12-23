import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import {
  ArrowBigDown,
  ArrowBigUp,
  Bookmark,
  Flag,
  Ghost,
  MessageSquare,
  Share2,
  Trash2,
} from 'lucide-react';
import { api, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Post } from '../../types';
import { ReportModal } from '../moderation/ReportModal';
import { Avatar, VerifiedBadge } from '../ui';

export function PostCard({
  post,
  onUpdated,
  onDeleted,
  expanded = false,
}: {
  post: Post;
  onUpdated?: (updated: Post) => void;
  onDeleted?: (postId: string) => void;
  expanded?: boolean;
}) {
  const { toast } = useToast();
  const [voting, setVoting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const handleVote = async (val: 1 | -1) => {
    if (voting) return;
    setVoting(true);
    const nextVal = post.userVote === val ? 0 : val;
    try {
      const { data } = await api.post(`/posts/${post.id}/vote`, { value: nextVal });
      onUpdated?.({
        ...post,
        upvotes: data.upvotes,
        downvotes: data.downvotes,
        score: data.score,
        userVote: data.userVote,
      });
    } catch (err) {
      toast({ title: 'Vote failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setVoting(false);
    }
  };

  const handleSave = async () => {
    try {
      const { data } = await api.post<{ isSaved: boolean }>(`/posts/${post.id}/save`);
      onUpdated?.({ ...post, isSaved: data.isSaved });
      toast({
        title: data.isSaved ? 'Saved post' : 'Removed from saved',
        variant: 'success',
      });
    } catch (err) {
      toast({ title: 'Action failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied!', description: 'Share this campus discussion.', variant: 'success' });
    } catch {
      toast({ title: 'Link ready', description: url });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      toast({ title: 'Post deleted', variant: 'success' });
      onDeleted?.(post.id);
    } catch (err) {
      toast({ title: 'Delete failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="card-hover p-5 space-y-3.5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={post.author.displayName || 'N'}
              src={post.author.avatar}
              isAnonymous={post.isAnonymous}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {post.isAnonymous || !post.author.username ? (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Anonymous NITian
                    <Ghost className="w-3.5 h-3.5 text-violet-400" />
                  </span>
                ) : (
                  <Link
                    to={`/profile/${post.author.username}`}
                    className="text-sm font-semibold hover:text-sky-600 dark:hover:text-sky-400 transition-colors truncate"
                  >
                    {post.author.displayName}
                  </Link>
                )}
                {!post.isAnonymous && post.author.isVerified && (
                  <VerifiedBadge role={post.author.role} />
                )}
                {!post.isAnonymous && post.author.instituteCode && (
                  <span
                    className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20"
                    title={post.author.instituteName || post.author.instituteCode}
                  >
                    {post.author.instituteCode}
                  </span>
                )}
                {!post.isAnonymous && post.author.username && (
                  <span className="text-xs text-slate-400">@{post.author.username}</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
                <span>{timeAgo}</span>
                {post.category?.slug && (
                  <>
                    <span>•</span>
                    <Link
                      to={`/community/${post.category.slug}`}
                      className="font-medium px-2 py-0.5 rounded-full text-[11px] hover:opacity-80 transition-opacity"
                      style={{
                        backgroundColor: `${post.category.color || '#6366f1'}20`,
                        color: post.category.color || '#818cf8',
                      }}
                    >
                      {post.category.name}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {post.isOwner && (
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                title="Delete post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {!post.isOwner && (
              <button
                onClick={() => setReportOpen(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 transition-colors"
                title="Report post"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {expanded ? (
          <div className="space-y-2.5">
            <h1 className="text-xl font-bold tracking-tight leading-snug">{post.title}</h1>
            <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
              {post.content}
            </p>
          </div>
        ) : (
          <Link to={`/post/${post.id}`} className="block group space-y-1.5">
            <h2 className="text-base sm:text-[17px] font-bold tracking-tight group-hover:text-brand-500 transition-colors leading-snug">
              {post.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300/90 leading-relaxed line-clamp-3 whitespace-pre-wrap break-words">
              {post.content}
            </p>
          </Link>
        )}

        {/* Action Bar */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-white/[0.07]">
          <div className="flex items-center gap-2">
            {/* Reddit-inspired warm orange upvote + cool indigo downvote pill */}
            <div className="inline-flex items-center rounded-full bg-[#F1F5F9] dark:bg-white/[0.07] border border-slate-200/80 dark:border-white/[0.08] p-0.5">
              <button
                onClick={() => handleVote(1)}
                className={`p-1.5 rounded-full active:scale-90 transition-all ${
                  post.userVote === 1
                    ? 'bg-[#FF4500]/15 text-[#EA580C] dark:text-[#FB923C]'
                    : 'text-slate-500 hover:bg-[#FF4500]/10 hover:text-[#EA580C]'
                }`}
                aria-label="Upvote post"
              >
                <ArrowBigUp className={`w-4.5 h-4.5 ${post.userVote === 1 ? 'fill-current' : ''}`} />
              </button>
              <span
                className={`text-xs font-bold px-1.5 min-w-[24px] text-center ${
                  post.userVote === 1
                    ? 'text-[#EA580C] dark:text-[#FB923C]'
                    : post.userVote === -1
                      ? 'text-[#6366F1] dark:text-[#A5B4FC]'
                      : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {post.score}
              </span>
              <button
                onClick={() => handleVote(-1)}
                className={`p-1.5 rounded-full active:scale-90 transition-all ${
                  post.userVote === -1
                    ? 'bg-[#6366F1]/15 text-[#4F46E5] dark:text-[#A5B4FC]'
                    : 'text-slate-500 hover:bg-[#6366F1]/10 hover:text-[#4F46E5]'
                }`}
                aria-label="Downvote post"
              >
                <ArrowBigDown className={`w-4.5 h-4.5 ${post.userVote === -1 ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              to={`/post/${post.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 bg-[#F1F5F9]/70 dark:bg-white/[0.05] hover:bg-sky-500/12 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{post.commentsCount}</span>
            </Link>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleSave}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                post.isSaved
                  ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15'
                  : 'text-slate-500 hover:bg-amber-500/10 hover:text-amber-600'
              }`}
              title={post.isSaved ? 'Unsave' : 'Save post'}
            >
              <Bookmark className={`w-4 h-4 ${post.isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:bg-emerald-500/10 hover:text-emerald-600 transition-colors"
              title="Copy link"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.article>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="post"
        targetId={post.id}
        targetLabel={post.title}
      />
    </>
  );
}
