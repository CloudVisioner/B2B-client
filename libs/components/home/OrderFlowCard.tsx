import React from 'react';
import { Check } from 'lucide-react';
import { useLoop } from './useLoop';
import { tr, msg, currency } from '../../i18n';

/** Looping picture of the whole flow: job, quotes, accept, order steps. Example data only. */
const LOOP_MS = 13000;
const QUOTES = [
  { name: 'Pixel & Co', price: 1850 },
  { name: 'CodeCraft Labs', price: 2400 },
  { name: 'Nova Web Studio', price: 2000 },
];
const QUOTE_TIMES = [1500, 2400, 3300];
const ACCEPT_AT = 4800;
const STEPS = [
  { label: msg('Job posted'), at: 600 },
  { label: msg('Quote accepted'), at: ACCEPT_AT },
  { label: msg('In progress'), at: 6400 },
  { label: msg('Delivered'), at: 8200 },
  { label: msg('Completed'), at: 10000 },
];

function OrderFlowWaiting({ quotes, accepted }: { quotes: number; accepted: boolean }) {
  return (
    <p className="mt-8 h-6 text-base font-semibold text-slate-500 dark:text-slate-400" aria-live="off">
      {quotes < 3 ? (
        <span className="inline-flex items-center gap-2">
          {tr('Waiting for quotes')}
          <span className="inline-flex gap-1" aria-hidden>
            {[0, 1, 2].map((d) => (
              <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-400 motion-reduce:animate-none" style={{ animationDelay: `${d * 200}ms` }} />
            ))}
          </span>
        </span>
      ) : accepted ? (
        tr('Quote accepted')
      ) : (
        tr('3 quotes received')
      )}
    </p>
  );
}

function OrderFlowHeader({ done }: { done: number }) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-5">
      {STEPS.map((s, i) => {
        const on = i < done;
        return (
          <li key={s.label} className="flex items-center gap-2 sm:flex-col sm:text-center">
            <span
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-colors duration-500 ${
                on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-slate-500 dark:border-slate-600'
              }`}
            >
              {on ? <Check className="h-5 w-5" /> : i + 1}
            </span>
            <span className={`text-base ${on ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              {tr(s.label)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderFlowAccepted({ quotes, accepted }: { quotes: number; accepted: boolean }) {
  return (
    <div className="mt-3 grid gap-3 md:grid-cols-3 md:gap-5">
      {QUOTES.map((q, i) => {
        const arrived = i < quotes;
        const chosen = accepted && i === 2;
        return (
          <div key={q.name} className="relative min-h-[5.5rem]">
            {/* soft placeholder, fades out when the real quote arrives */}
            <div
              aria-hidden
              className={`absolute inset-0 rounded-2xl border border-slate-200 bg-slate-100/80 p-5 transition-opacity duration-500 dark:border-slate-700 dark:bg-slate-800/60 ${
                arrived ? 'opacity-0' : 'animate-pulse opacity-100 motion-reduce:animate-none'
              }`}
            >
              <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="mt-3 h-3.5 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
            <div
              className={`rounded-2xl border p-5 transition duration-500 ${arrived ? 'translate-y-0' : 'translate-y-3'} ${
                chosen ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-200 dark:border-slate-700'
              }`}
              style={{ opacity: !arrived ? 0 : accepted && !chosen ? 0.45 : 1 }}
            >
              <p className="truncate text-lg font-bold text-slate-900 dark:text-white">{q.name}</p>
              <p className="mt-1 flex items-center justify-between text-base text-slate-600 dark:text-slate-300">
                {currency()}{q.price.toLocaleString('en-US')}
                <span className={`font-semibold text-indigo-600 dark:text-indigo-400 ${chosen ? 'opacity-100' : 'opacity-0'}`}>{tr('Accepted')}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const OrderFlowCard: React.FC = () => {
  const t = useLoop(LOOP_MS);
  const quotes = QUOTE_TIMES.filter((at) => t >= at).length;
  const done = STEPS.filter((s) => t >= s.at).length;
  const accepted = t >= ACCEPT_AT;
  // Counts up for one second after the buyer accepts.
  const price = Math.round(QUOTES[2].price * Math.max(0, Math.min(1, (t - ACCEPT_AT) / 1000)));

  const counters = [
    { label: tr('Quotes received'), value: String(quotes) },
    { label: tr('Agreed price'), value: `${currency()}${price.toLocaleString('en-US')}` },
    { label: tr('Progress'), value: `${done * 20}%` },
  ];

  return (
    <div
      className="rounded-[2rem] border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_32px_rgba(15,23,42,0.1)] backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 md:p-14"
      role="img"
      aria-label={tr('Example: a job is posted, three quotes arrive, the buyer accepts one, and the order moves from in progress to delivered to completed')}
    >
      <div className="mb-7 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xl font-bold text-slate-900 dark:text-white md:text-2xl">{tr('Website for a bakery')}</p>
          <p className="text-base text-slate-500 dark:text-slate-400">{tr('Example order')}</p>
        </div>
        <span className="flex-shrink-0 rounded-full bg-indigo-50 px-4 py-2 text-base font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {done > 0 ? tr(STEPS[done - 1].label) : tr('New job')}
        </span>
      </div>

      <div className="h-3.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 transition-all duration-700 ease-out"
          style={{ width: `${done * 20}%` }}
        />
      </div>

      <OrderFlowHeader done={done} />

      <OrderFlowWaiting quotes={quotes} accepted={accepted} />
      <OrderFlowAccepted quotes={quotes} accepted={accepted} />

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-100 pt-8 text-center dark:border-slate-800">
        {counters.map((c) => (
          <div key={c.label}>
            <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white md:text-5xl">{c.value}</p>
            <p className="mt-2 text-sm font-semibold text-slate-500 md:text-base dark:text-slate-400">{tr(c.label)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderFlowCard;
