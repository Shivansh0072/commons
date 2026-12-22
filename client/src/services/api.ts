import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // Always send HttpOnly session cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fallback Authorization header when a token is stored in session memory
// (useful in cross-origin environments where third-party cookies are restricted by Safari ITP).
let memoryToken: string | null = null;

export function setApiToken(token: string | null) {
  memoryToken = token;
  if (token) {
    try {
      sessionStorage.setItem('nith_token', token);
    } catch {
      /* ignore storage errors */
    }
  } else {
    try {
      sessionStorage.removeItem('nith_token');
    } catch {
      /* ignore storage errors */
    }
  }
}

export function getApiToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    return sessionStorage.getItem('nith_token');
  } catch {
    return null;
  }
}

api.interceptors.request.use((config) => {
  const token = getApiToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.message === 'Network Error') {
      return 'Cannot reach the server. Please make sure the backend is running.';
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
