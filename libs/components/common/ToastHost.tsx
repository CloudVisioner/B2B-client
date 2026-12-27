import React, { useEffect, useState } from 'react';
import { subscribeToast, ToastItem } from '../../utils/toast';
import { tr } from '../../i18n';

const STYLE: Record<string, string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-slate-200 bg-white text-slate-800',
};

/** Shows the toast from libs/utils/toast.ts. Mounted once in _app.tsx. */
export default function ToastHost() {
  const [toast, setToast] = useState<ToastItem | null>(null);

  useEffect(() => subscribeToast(setToast), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[10000] max-w-sm" role={toast.kind === 'error' ? 'alert' : 'status'}>
      <div className={'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ' + (STYLE[toast.kind] || STYLE.info)}>
        <span className="flex-1">{toast.text}</span>
        <button onClick={() => setToast(null)} aria-label={tr('Close')} className="font-bold opacity-60 hover:opacity-100">
          ×
        </button>
      </div>
    </div>
  );
}
