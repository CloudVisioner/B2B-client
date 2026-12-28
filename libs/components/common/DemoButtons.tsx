import { UserRole } from '../../graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import { isDemoSandbox, logIn, logOut } from '../../auth';
import { DEMO_LOGIN_AVAILABLE } from '../../../apollo/user/query';
import { DEMO_LOGIN } from '../../../apollo/user/mutation';
import { localePath, tr } from '../../i18n';
import { AI_PATH } from './AiLink';

/** "Try as buyer / provider": the same buttons on the login and sign-up pages. Shown only when the server has demos. */
export default function DemoButtons({ heading, disabled }: { heading?: string; disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { data } = useQuery(DEMO_LOGIN_AVAILABLE, { fetchPolicy: 'network-only' });
  const [demoLogin] = useMutation(DEMO_LOGIN);

  const tryDemo = async (role: 'BUYER' | 'PROVIDER') => {
    setError('');
    setBusy(true);
    try {
      if (isDemoSandbox()) await logOut(); // do not leave the old sandbox behind
      const res = await demoLogin({ variables: { role: role === 'BUYER' ? UserRole.BUYER : UserRole.PROVIDER } });
      logIn(res.data.demoLogin.accessToken);
      // A full page load, so nothing of an earlier account stays in the cache.
      const home = role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard';
      window.location.assign(localePath(router.query.next === 'ai' && role === 'BUYER' ? AI_PATH : home));
    } catch (err: any) {
      setError(err?.message || tr('The demo is not available right now.'));
      setBusy(false);
    }
  };

  if (!data?.demoLoginAvailable) return null;
  return (
    <div className="mb-6">
      {heading && <p className="mb-3 text-center text-sm font-bold text-slate-700 dark:text-slate-200">{heading}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button type="button" onClick={() => tryDemo('BUYER')} disabled={busy || disabled} className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-3 px-4 disabled:opacity-60 transition-colors">
          {tr('Try as buyer')}
        </button>
        <button type="button" onClick={() => tryDemo('PROVIDER')} disabled={busy || disabled} className="rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-bold py-3 px-4 disabled:opacity-60 transition-colors">
          {tr('Try as provider')}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">{tr('No sign-up. Your own private demo. It lasts 1 to 3 hours, then it is deleted.')}</p>
      {error && <p role="alert" className="mt-2 text-center text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
