import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { api } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface SocketContextValue {
  socket: Socket | null;
  connected: boolean;
  onlineUsers: Set<string>;
  unreadNotifications: number;
  setUnreadNotifications: React.Dispatch<React.SetStateAction<number>>;
}

const SocketContext = createContext<SocketContextValue | undefined>(undefined);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    if (!user?.isEmailVerified || !user.profileCompleted) {
      disconnectSocket();
      setSocket(null);
      setConnected(false);
      setOnlineUsers(new Set());
      return;
    }

    // Load initial unread notification count
    api
      .get<{ unreadCount: number }>('/notifications?limit=1')
      .then(({ data }) => setUnreadNotifications(data.unreadCount || 0))
      .catch(() => {});

    const s = connectSocket();
    setSocket(s);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onSnapshot = ({ onlineUserIds }: { onlineUserIds: string[] }) => {
      setOnlineUsers(new Set(onlineUserIds));
    };
    const onOnline = ({ userId }: { userId: string }) => {
      setOnlineUsers((prev) => new Set(prev).add(userId));
    };
    const onOffline = ({ userId }: { userId: string }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    };
    const onNotification = (notif: { message?: string }) => {
      setUnreadNotifications((c) => c + 1);
      if (notif?.message) {
        toast({ title: 'New notification', description: notif.message });
      }
    };

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    s.on('presence:snapshot', onSnapshot);
    s.on('user:online', onOnline);
    s.on('user:offline', onOffline);
    s.on('notification:new', onNotification);

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.off('presence:snapshot', onSnapshot);
      s.off('user:online', onOnline);
      s.off('user:offline', onOffline);
      s.off('notification:new', onNotification);
    };
  }, [user?.id, user?.isEmailVerified, user?.profileCompleted, toast]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        onlineUsers,
        unreadNotifications,
        setUnreadNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
}
