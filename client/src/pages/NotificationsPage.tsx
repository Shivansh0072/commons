import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useSocket } from '../context/SocketContext';
import type { NotificationItem } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Avatar, EmptyState, LoadingSpinner } from '../components/ui';

export function NotificationsPage() {
  const { setUnreadNotifications } = useSocket();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=40');
      setItems(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkAll = async () => {
    await api.patch('/notifications/read-all');
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotifications(0);
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/notifications/${id}`);
    setItems((prev) => prev.filter((n) => n.id !== id));
  };

  const getTargetLink = (n: NotificationItem) => {
    if (n.referenceType === 'post' && n.referenceId) return `/post/${n.referenceId}`;
    if (n.referenceType === 'friend_request') return '/friends';
    if (n.referenceType === 'room_invite') return '/communities';
    if (n.referenceType === 'user' && n.sender?.username) return `/profile/${n.sender.username}`;
    return '/home';
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          {items.some((n) => !n.isRead) && (
            <button onClick={handleMarkAll} className="btn-secondary py-1.5 px-3 text-xs">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="All caught up"
            description="Friend requests, replies, and campus alerts will show up here in real time."
          />
        ) : (
          <div className="space-y-2.5">
            {items.map((n) => (
              <div
                key={n.id}
                className={`card p-4 flex items-center justify-between gap-3 ${
                  !n.isRead ? 'border-brand-500/40 bg-brand-500/[0.04]' : ''
                }`}
              >
                <Link
                  to={getTargetLink(n)}
                  onClick={() => {
                    if (!n.isRead) {
                      api.patch(`/notifications/${n.id}/read`).catch(() => {});
                      setUnreadNotifications((c) => Math.max(0, c - 1));
                    }
                  }}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  <Avatar
                    name={n.sender?.displayName || 'N'}
                    src={n.sender?.avatar}
                    isAnonymous={n.sender?.isAnonymous}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
                  title="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
