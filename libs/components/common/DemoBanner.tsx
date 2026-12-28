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

type UseDemoBarArgs = { setRole: React.Dispatch<React.SetStateAction<string>>; setHint: React.Dispatch<React.SetStateAction<boolean>>; asPath: string; user: any };

function useDemoBar({ setRole, setHint, asPath, user }: UseDemoBarArgs) {
  useEffect(() => {
    const current = isDemoSandbox() ? getTokenRole() : '';
    setRole(current);
    setHint(current === 'BUYER' && !localStorage.getItem(HINT_SEEN));
  }, [asPath, user]);

  // The bar gets its own strip at the bottom: the page is made that much shorter (app.scss, html.demo-bar),
  // so it never lies over a button. Its height changes with the screen width and the hint.
  const [bar, setBar] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!bar) return;
    const root = document.documentElement;
    const watch = new ResizeObserver(() => root.style.setProperty('--demo-bar', `${bar.offsetHeight}px`));
    watch.observe(bar);
    root.classList.add('demo-bar');
    return () => {
      watch.disconnect();
      root.classList.remove('demo-bar');
    };
  }, [bar]);

  return { setBar };
}

/** Shown on every page while the visitor is in a private demo sandbox, with the switch between its two accounts. */
export default function DemoBanner() {
  const { asPath, pathname } = useRouter();
  const user = useReactiveVar(userVar);
  const [role, setRole] = useState('');
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [switchRole] = useMutation(DEMO_SWITCH_ROLE);

  // In an effect, so the server and the first browser render are the same.
  const { setBar } = useDemoBar({ setRole, setHint, asPath, user });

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
    <div
      ref={setBar}
      data-testid="demo-bar"
      className="fixed inset-x-0 bottom-0 z-[90] flex flex-col items-center gap-1 border-t border-amber-300 bg-amber-50 py-2 pl-4 pr-20 text-center text-xs font-semibold text-amber-900 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-200 sm:text-sm"
    >
      {hint && (
        <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
          <span>{tr('Post a request, then switch to provider to send a quote.')}</span>
          <button type="button" data-testid="demo-hint-close" onClick={closeHint} aria-label={tr('Close')} className="shrink-0 rounded px-2 text-lg leading-none hover:text-indigo-900 dark:hover:text-white">
            ×
          </button>
        </div>
      )}
      <div role="status" className="flex flex-col items-center gap-1 sm:flex-row sm:gap-3">
        <span>{tr('Demo account: private, lasts 1 to 3 hours, then it is deleted.')}</span>
        <button type="button" onClick={change} disabled={busy} className="whitespace-nowrap rounded-full bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
          {role === 'BUYER' ? tr('Switch to provider view') : tr('Switch to buyer view')}
        </button>
      </div>
    </div>
  );
}
