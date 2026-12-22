import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContextValue {
  toast: (opts: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (opts: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...opts, id }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-20 md:bottom-5 right-4 z-[90] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
        {toasts.map((item) => {
          const isError = item.variant === 'error';
          const isSuccess = item.variant === 'success';
          return (
            <div
              key={item.id}
              className={`pointer-events-auto animate-slide-up flex items-start gap-3 rounded-xl border p-3.5 shadow-xl backdrop-blur-xl ${
                isError
                  ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                  : isSuccess
                    ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                    : 'bg-white/95 dark:bg-[#131826]/95 border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100'
              }`}
            >
              {isError ? (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : isSuccess ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-tight">{item.title}</p>
                {item.description && (
                  <p className="text-xs opacity-80 mt-0.5 leading-snug">{item.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(item.id)}
                className="opacity-60 hover:opacity-100 transition-opacity"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
