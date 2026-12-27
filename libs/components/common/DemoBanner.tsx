import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { DEMO_SWITCH_ROLE } from '../../../apollo/user/mutation';
import { getTokenRole, isDemoSandbox, logIn } from '../../auth';
import { demoFocus, otherSideUrl } from '../../utils/demoFocus';
import { toastError } from '../../utils/toast';
import { localePath, tr } from '../../i18n';

const HINT_SEEN = 'demoHintSeen';

/** Shown on every page while the visitor is in a private demo sandbox, with the switch between its two accounts. */
export default function DemoBanner() {
  const { asPath, pathname } = useRouter();
  const user = useReactiveVar(userVar);
  const [role, setRole] = useState('');
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [switchRole] = useMutation(DEMO_SWITCH_ROLE);

  // In an effect, so the server and the first browser render are the same.
  useEffect(() => {
    const current = isDemoSandbox() ? getTokenRole() : '';
    setRole(current);
    setHint(current === 'BUYER' && !localStorage.getItem(HINT_SEEN));
  }, [asPath, user]);

  if (role !== 'BUYER' && role !== 'PROVIDER') return null;

  const closeHint = () => {
    localStorage.setItem(HINT_SEEN, '1');
    setHint(false);
  };

  const change = async () => {
    setBusy(true);
    try {
      const { data } = await switchRole();
      closeHint();
      const target = otherSideUrl(role, pathname, demoFocus());
      logIn(data.demoSwitchRole.accessToken);
      // A full page load, so nothing of the other account stays in the cache.
      window.location.assign(localePath(target));
    } catch (error) {
      toastError(error as Error, tr('The demo is not available right now.'));
      setBusy(false);
    }
  };

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[90] flex w-max max-w-[calc(100vw-7rem)] -translate-x-1/2 flex-col items-center gap-2">
      {hint && (
        <div className="pointer-events-auto flex max-w-sm items-start gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <span>{tr('Post a request, then switch to provider to send a quote.')}</span>
          <button type="button" onClick={closeHint} aria-label={tr('Close')} className="shrink-0 rounded px-1 text-lg leading-none text-indigo-100 hover:text-white">
            ×
          </button>
        </div>
      )}
      <div
        role="status"
        className="pointer-events-auto flex flex-col items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-900 shadow-lg dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-200 sm:flex-row sm:gap-3 sm:rounded-full sm:text-sm"
      >
        <span>{tr('Demo account: private, deleted after 1 hour of inactivity.')}</span>
        <button type="button" onClick={change} disabled={busy} className="whitespace-nowrap rounded-full bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
          {role === 'BUYER' ? tr('Switch to provider view') : tr('Switch to buyer view')}
        </button>
      </div>
    </div>
  );
}
