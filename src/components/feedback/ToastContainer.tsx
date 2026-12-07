import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useConnectHub } from '../../context/ConnectHubContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useConnectHub();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
          role="status"
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[var(--status-success)] shrink-0" />
            )}
            {toast.tone === 'info' && (
              <Info className="w-4 h-4 text-[var(--status-info)] shrink-0" />
            )}
            {toast.tone === 'warning' && (
              <AlertTriangle className="w-4 h-4 text-[var(--status-warning)] shrink-0" />
            )}
            <span className="truncate font-medium">{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Fermer la notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded-[4px]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
