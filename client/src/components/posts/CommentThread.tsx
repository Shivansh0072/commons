import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ArrowBigDown, ArrowBigUp, Flag, Ghost, MessageSquare, Trash2 } from 'lucide-react';
import { api, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { CommentItem } from '../../types';
import { ReportModal } from '../moderation/ReportModal';
import { Avatar } from '../ui';

export function CommentThread({
  comments,
  postId,
  onRefresh,
}: {
  comments: CommentItem[];
  postId: string;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          postId={postId}
          onRefresh={onRefresh}
        />
      ))}
    </div>
  );
}

function CommentNode({
  comment,
  postId,
  onRefresh,
}: {
  comment: CommentItem;
  postId: string;
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyAnon, setReplyAnon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [score, setScore] = useState(comment.score);
  const [userVote, setUserVote] = useState(comment.userVote);

  const handleVote = async (val: 1 | -1) => {
    const nextVal = userVote === val ? 0 : val;
    try {
      const { data } = await api.post(`/comments/${comment.id}/vote`, { value: nextVal });
      setScore(data.score);
      setUserVote(data.userVote);
    } catch (err) {
      toast({ title: 'Vote failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/posts/${postId}/comments`, {
        content: replyText,
        parentCommentId: comment.id,
        isAnonymous: replyAnon,
      });
      setReplyText('');
      setReplyOpen(false);
      onRefresh();
    } catch (err) {
      toast({ title: 'Reply failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Remove this comment?')) return;
    try {
      await api.delete(`/comments/${comment.id}`);
      onRefresh();
    } catch (err) {
      toast({ title: 'Delete failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <div className={comment.depth > 0 ? 'ml-5 sm:ml-7 pl-3 border-l-2 border-slate-200 dark:border-white/10' : ''}>
      <div className="rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Avatar
              name={comment.author.displayName || 'A'}
              src={comment.author.avatar}
              isAnonymous={comment.isAnonymous}
              size="xs"
            />
            {comment.isAnonymous || !comment.author.username ? (
              <span className="text-xs font-semibold inline-flex items-center gap-1">
                {comment.author.displayName}
                {comment.status === 'active' && <Ghost className="w-3 h-3 text-violet-400" />}
              </span>
            ) : (
              <Link
                to={`/profile/${comment.author.username}`}
                className="text-xs font-semibold hover:text-brand-500"
              >
                @{comment.author.username}
              </Link>
            )}
            <span className="text-[11px] text-slate-400">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          {comment.status === 'active' && (
            <div className="flex items-center gap-1">
              {comment.isOwner ? (
                <button
                  onClick={handleDelete}
                  className="p-1 text-slate-400 hover:text-rose-500 rounded"
                  title="Delete comment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setReportOpen(true)}
                  className="p-1 text-slate-400 hover:text-amber-500 rounded"
                  title="Report comment"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
          {comment.content}
        </p>

        {comment.status === 'active' && (
          <div className="flex items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-0.5 text-xs">
              <button
                onClick={() => handleVote(1)}
                className={`p-1 rounded ${userVote === 1 ? 'text-brand-500' : 'text-slate-400 hover:text-brand-500'}`}
              >
                <ArrowBigUp className={`w-4 h-4 ${userVote === 1 ? 'fill-current' : ''}`} />
              </button>
              <span className="font-semibold text-slate-500 min-w-[16px] text-center">{score}</span>
              <button
                onClick={() => handleVote(-1)}
                className={`p-1 rounded ${userVote === -1 ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
              >
                <ArrowBigDown className={`w-4 h-4 ${userVote === -1 ? 'fill-current' : ''}`} />
              </button>
            </div>
            {comment.depth < 4 && (
              <button
                onClick={() => setReplyOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-500"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Reply
              </button>
            )}
          </div>
        )}

        {replyOpen && (
          <form onSubmit={handleReply} className="pt-2 space-y-2">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={2}
              placeholder="Write a reply..."
              className="input-field py-2 text-xs resize-none"
              required
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={replyAnon}
                  onChange={(e) => setReplyAnon(e.target.checked)}
                  className="rounded accent-violet-500"
                />
                Reply anonymously
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReplyOpen(false)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary py-1.5 px-3 text-xs">
                  {submitting ? 'Sending...' : 'Reply'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {comment.replies?.length > 0 && (
        <div className="mt-2.5 space-y-2.5">
          {comment.replies.map((reply) => (
            <CommentNode key={reply.id} comment={reply} postId={postId} onRefresh={onRefresh} />
          ))}
        </div>
      )}

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="comment"
        targetId={comment.id}
        targetLabel={comment.content.slice(0, 80)}
      />
    </div>
  );
}
