import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Star } from 'lucide-react';
import { RATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { getHeaders } from '../../../apollo/utils';
import { showToast, toastError } from '../../utils/toast';
import { tr, plural, msg } from '../../i18n';

export type RateTarget = { orgId: string; name: string };

/** Stars and a short review, right where the order is. Opened from Orders and the dashboard. */
export default function RateProvider({ target, onClose }: { target: RateTarget; onClose: () => void }) {
  const [stars, setStars] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [text, setText] = useState('');
  const [rate, { loading }] = useMutation(RATE_ORGANIZATION, { refetchQueries: ['GetMyOrders'] });

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);

  const save = async () => {
    try {
      await rate({ variables: { input: { orgId: target.orgId, rating: stars, comment: text.trim() } }, context: { headers: getHeaders() } });
      showToast(tr('Your review is saved.'), 'success');
      onClose();
    } catch (err) {
      toastError(err, tr('Could not save your review.'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="rate-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
        <h2 id="rate-title" className="text-lg font-bold text-slate-900 dark:text-white">{tr('Rate this provider')}</h2>
        <p className="mt-1 truncate text-sm text-slate-500">{target.name}</p>
        <div className="mt-4 flex gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" autoFocus={star === 1} aria-label={plural(star, msg('{n} star'), msg('{n} stars'))} aria-pressed={star === stars} onMouseEnter={() => setHovered(star)} onClick={() => setStars(star)} className="rounded-lg p-1">
              <Star className={`h-8 w-8 ${star <= (hovered || stars) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
            </button>
          ))}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} aria-label={tr('Your review')} placeholder={tr('Write a short review (optional)')} className="mt-3 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
        <div className="mt-4 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700">{tr('Not now')}</button>
          <button type="button" onClick={save} disabled={!stars || loading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{tr('Save review')}</button>
        </div>
      </div>
    </div>
  );
}
