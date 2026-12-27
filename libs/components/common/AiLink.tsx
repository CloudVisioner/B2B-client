import { UserRole } from '../../graphql/schema.generated';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { getTokenRole, isLoggedIn, logIn, logOut } from '../../auth';
import { DEMO_LOGIN_AVAILABLE } from '../../../apollo/user/query';
import { DEMO_LOGIN } from '../../../apollo/user/mutation';
import { localePath, tr } from '../../i18n';

/** The AI box on the post-request page. */
export const AI_PATH = '/post-job?ai=1';
/** Logged out: log in first, then continue to the AI box. */
export const AI_LOGIN_PATH = '/login?next=ai';

/** A provider asked for the AI assistant: say why not, and offer the demo buyer. */
export function AiForBuyersModal({ onClose }: { onClose: () => void }) {
  const { data } = useQuery(DEMO_LOGIN_AVAILABLE, { fetchPolicy: 'cache-first' });
  const [demoLogin] = useMutation(DEMO_LOGIN);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const tryAsBuyer = async () => {
    setBusy(true);
    setError('');
    try {
      await logOut();
      const res = await demoLogin({ variables: { role: UserRole.BUYER } });
      logIn(res.data.demoLogin.accessToken);
      // A full page load, so nothing of the earlier account stays in the cache.
      window.location.assign(localePath(AI_PATH));
    } catch (err: any) {
      // We are already logged out here, so the login page is the place to go on.
      setError(err?.message || tr('The demo is not available right now.'));
      setBusy(false);
    }
  };

  const demo = !!data?.demoLoginAvailable;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="ai-modal-text" className="w-full max-w-sm rounded-2xl bg-white p-6 text-left shadow-xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <p id="ai-modal-text" className="text-base font-semibold text-slate-900 dark:text-white">
          {demo ? tr('The AI assistant helps buyers write requests. Try it as a demo buyer?') : tr('The AI assistant helps buyers write requests.')}
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            {tr('Cancel')}
          </button>
          {demo && (
            <button type="button" autoFocus onClick={tryAsBuyer} disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
              {tr('Try as buyer')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Every "Try AI" link uses this, so each kind of visitor ends up somewhere that makes sense. */
export default function AiLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null); // null until we are in the browser
  const [open, setOpen] = useState(false);
  useEffect(() => setRole(isLoggedIn() ? getTokenRole() : ''), []);

  const onClick = (e: React.MouseEvent) => {
    if (!isLoggedIn() || getTokenRole() === 'BUYER') return; // the link does the right thing
    e.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <Link href={role === '' ? AI_LOGIN_PATH : AI_PATH} onClick={onClick} className={className}>
        {children}
      </Link>
      {open && <AiForBuyersModal onClose={() => setOpen(false)} />}
    </>
  );
}
