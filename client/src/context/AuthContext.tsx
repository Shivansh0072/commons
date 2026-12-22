import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setApiToken } from '../services/api';
import { disconnectSocket } from '../services/socket';
import type { PrivateUser } from '../types';

interface AuthContextValue {
  user: PrivateUser | null;
  isLoading: boolean;
  setUser: (user: PrivateUser | null) => void;
  refreshUser: () => Promise<void>;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<PrivateUser>;
  logout: () => Promise<void>;
  setSessionFromVerify: (user: PrivateUser, token?: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PrivateUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get<{ user: PrivateUser }>('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
      setApiToken(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = useCallback(async (identifier: string, password: string, rememberMe = true) => {
    const { data } = await api.post<{ user: PrivateUser; token?: string }>('/auth/login', {
      identifier,
      password,
      rememberMe,
    });
    if (data.token) setApiToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const setSessionFromVerify = useCallback((verifiedUser: PrivateUser, token?: string) => {
    if (token) setApiToken(token);
    setUser(verifiedUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* proceed with client logout even if server call fails */
    }
    disconnectSocket();
    setApiToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, setUser, refreshUser, login, logout, setSessionFromVerify }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
