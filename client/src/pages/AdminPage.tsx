import React, { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingSpinner } from '../components/ui';

export function AdminPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<
    Array<{
      id: string;
      username: string;
      email: string;
      role: string;
      accountStatus: string;
      warningCount: number;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, uRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
      ]);
      setStats(ovRes.data.stats || {});
      setUsers(uRes.data.users || []);
    } catch (err) {
      toast({ title: 'Admin load failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      toast({ title: `Role updated to ${role}`, variant: 'success' });
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/communities', { name, slug, description });
      toast({ title: `Community "${name}" created!`, variant: 'success' });
      setName('');
      setSlug('');
      setDescription('');
      load();
    } catch (err) {
      toast({ title: 'Failed', description: extractErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppLayout fullWidth>
      <div className="max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-brand-500" /> Admin Panel
        </h1>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* Platform Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Users', value: stats.totalUsers },
                { label: 'Verified', value: stats.verifiedUsers },
                { label: 'Posts', value: stats.totalPosts },
                { label: 'Comments', value: stats.totalComments },
                { label: 'Pending Reports', value: stats.pendingReports },
                { label: 'Communities', value: stats.communitiesCount },
              ].map((m) => (
                <div key={m.label} className="card p-4">
                  <p className="text-[11px] text-slate-400">{m.label}</p>
                  <p className="text-2xl font-bold mt-1">{m.value ?? 0}</p>
                </div>
              ))}
            </div>

            {/* Create Community */}
            <form onSubmit={handleCreateCommunity} className="card p-5 space-y-3">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-brand-500" /> Add Campus Community
              </h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
                  }}
                  placeholder="Name (e.g. Gaming)"
                  className="input-field text-xs"
                  required
                />
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="slug (e.g. gaming)"
                  className="input-field text-xs"
                  required
                />
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description"
                  className="input-field text-xs"
                  required
                />
              </div>
              <button type="submit" className="btn-primary text-xs py-2">
                Create Community
              </button>
            </form>

            {/* User Management */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-white/[0.06]">
                <h2 className="text-sm font-bold">Manage Users & Roles</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-400">
                    <tr>
                      <th className="p-3">Username</th>
                      <th className="p-3">Verified Email</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-medium">@{u.username}</td>
                        <td className="p-3 text-slate-400">{u.email}</td>
                        <td className="p-3">{u.accountStatus}</td>
                        <td className="p-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="bg-slate-100 dark:bg-white/10 rounded-lg px-2 py-1 text-xs"
                          >
                            <option value="student" className="bg-slate-900 text-white">student</option>
                            <option value="moderator" className="bg-slate-900 text-white">moderator</option>
                            <option value="admin" className="bg-slate-900 text-white">admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
