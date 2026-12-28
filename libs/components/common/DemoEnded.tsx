import React, { useEffect } from 'react';
import { useReactiveVar } from '@apollo/client';
import { clearDemoEnded, demoEndedVar, wasDemoEnded } from '../../utils/demoEnded';
import { localePath, tr } from '../../i18n';
import DemoButtons from './DemoButtons';
import LanguageSwitch from './LanguageSwitch';

/** Covers the page when a demo sandbox expired while the visitor was using it. */
export default function DemoEnded() {
  const ended = useReactiveVar(demoEndedVar);

  // After a reload or a redirect. In an effect, so the server and the first browser render are the same.
  useEffect(() => {
    if (wasDemoEnded()) demoEndedVar(true);
  }, []);

  if (!ended) return null;

  const goHome = () => {
    clearDemoEnded();
    window.location.assign(localePath('/'));
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-slate-900/80 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="demo-ended-title" className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900">
        <div className="mb-2 flex justify-end">
          <LanguageSwitch />
        </div>
        <h2 id="demo-ended-title" className="mb-5 text-xl font-bold text-slate-900 dark:text-white">
          {tr('Your demo ended. Start a new one')}
        </h2>
        <DemoButtons />
        <button type="button" onClick={goHome} className="text-sm font-semibold text-slate-500 underline hover:text-slate-800 dark:hover:text-slate-200">
          {tr('Go to the home page')}
        </button>
      </div>
    </div>
  );
}
