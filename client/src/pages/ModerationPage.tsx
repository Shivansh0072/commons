import React, { useCallback, useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { ReportItem } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { EmptyState, LoadingSpinner } from '../components/ui';

export function ModerationPage() {
  const { toast } = useToast();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [logs, setLogs] = useState<
    Array<{ id: string; actor: { username: string; role: string } | null; action: string; reason: string; createdAt: string }>
  >([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, logRes] = await Promise.all([
        api.get(`/moderation/reports?status=${statusFilter}`),
        api.get('/moderation/logs'),
      ]);
      setReports(repRes.data.reports || []);
      setLogs(logRes.data.logs || []);
    } catch (err) {
      toast({ title: 'Load failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (reportId: string, status: string) => {
    await api.patch(`/moderation/reports/${reportId}`, {
      status,
      resolutionNote: `Updated to ${status} via dashboard`,
    });
    toast({ title: `Report ${status}`, variant: 'success' });
    load();
  };

  const removePost = async (postId: string, reportId: string) => {
    await api.post(`/moderation/posts/${postId}/remove`, { reason: 'Violated community guidelines' });
    await api.patch(`/moderation/reports/${reportId}`, {
      status: 'resolved',
      resolutionNote: 'Removed violating post',
    });
    toast({ title: 'Post removed & report resolved', variant: 'success' });
    load();
  };

  const warnUser = async (userId: string) => {
    const reason = window.prompt('Enter warning reason for the user:');
    if (!reason || reason.trim().length < 3) return;
    await api.post(`/moderation/users/${userId}/warn`, { reason });
    toast({ title: 'Warning issued', variant: 'success' });
    load();
  };

  const suspendUser = async (userId: string) => {
    const reason = window.prompt('Enter suspension reason (7 days):');
    if (!reason || reason.trim().length < 3) return;
    await api.post(`/moderation/users/${userId}/suspend`, { reason, durationDays: 7 });
    toast({ title: 'User suspended for 7 days', variant: 'success' });
    load();
  };

  return (
    <AppLayout fullWidth>
      <div className="max-w-5xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-amber-500" /> Moderation Queue
            </h1>
            <p className="text-sm text-slate-500">All moderation actions are logged for accountability.</p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-44"
          >
            <option value="pending" className="bg-slate-900 text-white">Pending</option>
            <option value="reviewing" className="bg-slate-900 text-white">Reviewing</option>
            <option value="resolved" className="bg-slate-900 text-white">Resolved</option>
            <option value="dismissed" className="bg-slate-900 text-white">Dismissed</option>
            <option value="all" className="bg-slate-900 text-white">All Reports</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : reports.length === 0 ? (
          <EmptyState icon={ShieldAlert} title="Queue is clear" description={`No ${statusFilter} reports right now.`} />
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-500 uppercase">
                        {r.targetType}
                      </span>
                      <span className="text-xs font-semibold text-rose-400">{r.reason}</span>
                      <span className="text-xs text-slate-400">
                        • {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Reported by @{r.reporter?.username || 'unknown'}
                    </p>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 uppercase">
                    {r.status}
                  </span>
                </div>

                {r.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">Note: {r.description}</p>
                )}

                {r.targetPreview && (
                  <div className="rounded-xl bg-slate-100 dark:bg-white/[0.04] p-3 text-xs space-y-1">
                    {r.targetPreview.title && <p className="font-bold">{r.targetPreview.title}</p>}
                    {r.targetPreview.content && <p className="opacity-80">{r.targetPreview.content}</p>}
                    {r.targetPreview.authorUsername && (
                      <p className="text-[11px] text-amber-400">
                        Internal author: @{r.targetPreview.authorUsername}
                        {r.targetPreview.isAnonymous ? ' (posted anonymously)' : ''}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {r.targetType === 'post' && r.targetPreview?.status === 'active' && (
                    <button
                      onClick={() => removePost(r.targetId, r.id)}
                      className="btn-danger py-1.5 px-3 text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove Post
                    </button>
                  )}
                  {r.targetPreview?.authorId && (
                    <>
                      <button
                        onClick={() => warnUser(r.targetPreview!.authorId)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        Warn User
                      </button>
                      <button
                        onClick={() => suspendUser(r.targetPreview!.authorId)}
                        className="btn-secondary py-1.5 px-3 text-xs text-rose-400"
                      >
                        Suspend 7d
                      </button>
                    </>
                  )}
                  {r.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(r.id, 'resolved')}
                        className="btn-primary py-1.5 px-3 text-xs"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => updateStatus(r.id, 'dismissed')}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recent Audit Log */}
        <div className="card p-5 space-y-3">
          <h2 className="text-sm font-bold">Audit Log (Recent Actions)</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-xs text-slate-400">No moderation actions recorded yet.</p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-2 text-xs py-2 border-b border-slate-100 dark:border-white/[0.05] last:border-0"
                >
                  <div>
                    <span className="font-semibold">@{l.actor?.username || 'system'}</span>{' '}
                    <span className="text-brand-400">{l.action.replace('_', ' ')}</span>
                    {l.reason ? <span className="text-slate-400"> — {l.reason}</span> : null}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
