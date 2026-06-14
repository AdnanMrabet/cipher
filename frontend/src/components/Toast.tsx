'use client';

import { useCallback, useRef, useState } from 'react';
import { CheckCircle2, Info, Loader2, X, AlertTriangle, ExternalLink } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  hash?: string;
  onRetry?: () => void;
}

export interface ToastApi {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, 'id'>) => number;
  update: (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => void;
  dismiss: (id: number) => void;
}

export function useToasts(): ToastApi {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(1);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const autoClose = useCallback(
    (id: number, kind: ToastKind) => {
      if (kind === 'success') timers.current[id] = setTimeout(() => dismiss(id), 9000);
      if (kind === 'info') timers.current[id] = setTimeout(() => dismiss(id), 5000);
      // loading and error persist until explicitly updated or dismissed
    },
    [dismiss],
  );

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = seq.current++;
      setToasts((list) => [...list, { ...t, id }]);
      autoClose(id, t.kind);
      return id;
    },
    [autoClose],
  );

  const update = useCallback(
    (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => {
      setToasts((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      if (patch.kind) {
        const timer = timers.current[id];
        if (timer) clearTimeout(timer);
        autoClose(id, patch.kind);
      }
    },
    [autoClose],
  );

  return { toasts, push, update, dismiss };
}

function Glyph({ kind }: { kind: ToastKind }) {
  if (kind === 'loading')
    return <Loader2 size={16} className="animate-spin text-[color:var(--signal)] shrink-0" />;
  if (kind === 'success')
    return <CheckCircle2 size={16} className="text-[color:var(--signal)] shrink-0" />;
  if (kind === 'error')
    return <AlertTriangle size={16} className="text-[color:var(--glitch)] shrink-0" />;
  return <Info size={16} className="text-muted shrink-0" />;
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast" role="status">
          <div className="flex items-start gap-2.5">
            <Glyph kind={t.kind} />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-paper">{t.title}</p>
              {t.body && <p className="mt-1 text-xs text-muted">{t.body}</p>}
              {t.hash && (
                <a
                  href={`${EXPLORER}/tx/${t.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-[color:var(--signal)] hover:underline"
                >
                  View on explorer
                  <ExternalLink size={11} />
                </a>
              )}
              {t.kind === 'error' && t.onRetry && (
                <button
                  type="button"
                  onClick={t.onRetry}
                  className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-paper underline hover:text-[color:var(--signal)]"
                >
                  Retry
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss"
              className="text-faint hover:text-paper shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
