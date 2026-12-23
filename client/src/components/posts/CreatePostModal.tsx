import React, { useEffect, useState } from 'react';
import { Ghost, UserCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Community, Post } from '../../types';
import { Modal } from '../ui';

export function CreatePostForm({
  defaultCategorySlug,
  onSuccess,
  onCancel,
}: {
  defaultCategorySlug?: string;
  onSuccess?: (post: Post) => void;
  onCancel?: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ communities: Community[] }>('/communities')
      .then(({ data }) => {
        const accessible = (data.communities || []).filter((c) => c.canAccess !== false);
        setCommunities(accessible);
        const preferred = defaultCategorySlug
          ? accessible.find((c) => c.slug === defaultCategorySlug)
          : accessible.find((c) => c.slug === 'general-discussion') || accessible[0];
        if (preferred) setCategoryId(preferred.id);
      })
      .catch(() => {});
  }, [defaultCategorySlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      toast({ title: 'Pick a category', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post<{ post: Post }>('/posts', {
        title,
        content,
        categoryId,
        isAnonymous,
      });
      toast({
        title: isAnonymous ? 'Posted anonymously!' : 'Post published!',
        variant: 'success',
      });
      setTitle('');
      setContent('');
      onSuccess?.(data.post);
    } catch (err) {
      toast({ title: 'Could not publish', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Identity Mode Switcher */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setIsAnonymous(false)}
          className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
            !isAnonymous
              ? 'border-brand-500 bg-brand-500/10 text-brand-500 dark:text-brand-300'
              : 'border-slate-200 dark:border-white/10 text-slate-500 hover:bg-white/5'
          }`}
        >
          <UserCheck className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">@{user?.username || 'you'}</p>
            <p className="text-[10px] opacity-75">Pseudonymous</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsAnonymous(true)}
          className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
            isAnonymous
              ? 'border-violet-500 bg-violet-500/15 text-violet-500 dark:text-violet-300'
              : 'border-slate-200 dark:border-white/10 text-slate-500 hover:bg-white/5'
          }`}
        >
          <Ghost className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">Anonymous NITian</p>
            <p className="text-[10px] opacity-75">Hidden from peers</p>
          </div>
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
          Community Category
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="input-field"
          required
        >
          {communities.some((c) => c.scope === 'personal') && (
            <optgroup label="Your Personal Rooms (Private)" className="bg-slate-900 text-white">
              {communities
                .filter((c) => c.scope === 'personal')
                .map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                    {c.name}
                  </option>
                ))}
            </optgroup>
          )}
          <optgroup label="Campus Rooms (Private / Guest)" className="bg-slate-900 text-white">
            {communities
              .filter((c) => c.scope === 'campus')
              .map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.name}{c.isGuest ? ' (Guest)' : ''}
                </option>
              ))}
          </optgroup>
          <optgroup label="Inter-NIT Common Pools (All 31 NITs)" className="bg-slate-900 text-white">
            {communities
              .filter((c) => c.scope === 'common' || !c.scope)
              .map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.name}
                </option>
              ))}
          </optgroup>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What’s on your mind around campus?"
          className="input-field"
          minLength={3}
          maxLength={160}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
          Discussion
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts, questions, tips, or confession. Remember: never share real names or roll numbers."
          rows={5}
          className="input-field resize-none"
          minLength={5}
          maxLength={5000}
          required
        />
        <p className="text-[11px] text-slate-400 mt-1.5">
          {isAnonymous
            ? 'Note: Your profile is hidden from other students, but linked internally for safety and moderation.'
            : `${content.length}/5000 characters`}
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Publishing...' : isAnonymous ? 'Post Anonymously' : 'Publish Post'}
        </button>
      </div>
    </form>
  );
}

export function CreatePostModal({
  open,
  onClose,
  onCreated,
  defaultCategorySlug,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (post: Post) => void;
  defaultCategorySlug?: string;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Start a campus discussion" maxWidth="max-w-xl">
      <CreatePostForm
        defaultCategorySlug={defaultCategorySlug}
        onCancel={onClose}
        onSuccess={(post) => {
          onCreated?.(post);
          onClose();
        }}
      />
    </Modal>
  );
}
