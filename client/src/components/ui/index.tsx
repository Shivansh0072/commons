import React from 'react';
import { BadgeCheck, Ghost, Loader2, Shield, X } from 'lucide-react';
import { getAvatarGradient } from '../../utils/constants';

export function Avatar({
  name = 'N',
  src,
  size = 'md',
  isAnonymous = false,
  isOnline = false,
}: {
  name?: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isAnonymous?: boolean;
  isOnline?: boolean;
}) {
  const dims = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  }[size];

  const dotDims = size === 'xs' || size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <div className="relative inline-flex shrink-0">
      {isAnonymous ? (
        <div
          className={`${dims} rounded-full bg-slate-800 dark:bg-white/10 border border-slate-700/40 dark:border-white/15 flex items-center justify-center text-slate-200`}
        >
          <Ghost className={size === 'xs' ? 'w-3.5 h-3.5' : 'w-1/2 h-1/2'} />
        </div>
      ) : src && (src.startsWith('http://') || src.startsWith('https://')) ? (
        <img
          src={src}
          alt={name}
          className={`${dims} rounded-full object-cover border border-white/10`}
        />
      ) : (
        <div
          className={`${dims} rounded-full bg-gradient-to-br ${getAvatarGradient(name)} flex items-center justify-center font-bold text-white shadow-inner select-none`}
        >
          {name.slice(0, 1).toUpperCase()}
        </div>
      )}
      {isOnline && !isAnonymous && (
        <span
          className={`absolute bottom-0 right-0 ${dotDims} rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#111520]`}
          title="Online"
        />
      )}
    </div>
  );
}

export function VerifiedBadge({ role }: { role?: string }) {
  if (role === 'admin') {
    return (
      <span
        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/25"
        title="Platform Administrator"
      >
        <Shield className="w-3 h-3" /> Admin
      </span>
    );
  }
  if (role === 'moderator') {
    return (
      <span
        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/25"
        title="Community Moderator"
      >
        <Shield className="w-3 h-3" /> Mod
      </span>
    );
  }
  return (
    <span title="Verified @nith.ac.in student" className="inline-flex text-brand-500 shrink-0">
      <BadgeCheck className="w-4 h-4" />
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} card p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
      <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function PostSkeleton() {
  return (
    <div className="card p-5 animate-pulse space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-32 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-2.5 w-20 rounded bg-slate-200 dark:bg-white/5" />
        </div>
      </div>
      <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
      <div className="space-y-2">
        <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-white/5" />
        <div className="h-3.5 w-5/6 rounded bg-slate-200 dark:bg-white/5" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card p-10 text-center flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
