import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { tr, msg } from '../../i18n';

/** Small shared pieces for the buyer and provider dashboards. Real data comes from the pages; this file only draws. */

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Counts from 0 to `value` once (400ms). Later changes jump directly. */
export function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (reduced || done.current || value === 0) {
      setShown(value);
      if (value !== 0) done.current = true;
      return;
    }
    done.current = true;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 400);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return <>{format ? format(shown) : shown}</>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`dk-skeleton rounded-md ${className}`} aria-hidden />;
}

export type Tone = 'indigo' | 'amber' | 'emerald' | 'rose' | 'purple' | 'sky';
const TONES: Record<Tone, string> = {
  indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  rose: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  purple: 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
};

type StatCardProps =
  {
    href: string; icon: string; tone: Tone; label: string; value: number; format?: (n: number) => string;
    sub?: string | null; note?: string; loading?: boolean;
  };

/** Clickable stat card: colored icon chip, number, label, optional real "this week" line. */
export function StatCard(props: StatCardProps) {
  if (props.loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <Skeleton className="h-10 w-10 mb-4" />
        <Skeleton className="h-8 w-16 mb-2" />
        <Skeleton className="h-3 w-24" />
      </div>
    );
  }
  return (
    <Link
      href={props.href}
      className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
    >
      <span className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${TONES[props.tone]}`}>
        <span translate="no" className="notranslate material-symbols-outlined text-[22px]">{props.icon}</span>
      </span>
      <p className="text-2xl sm:text-3xl font-bold text-slate-900 leading-none tabular-nums">
        <CountUp value={props.value} format={props.format} />
      </p>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2">{tr(props.label)}</p>
      {props.sub ? <p className="text-xs font-semibold text-emerald-600 mt-1">{props.sub}</p> : null}
      {props.note ? <p className="text-[11px] text-slate-400 mt-1">{props.note}</p> : null}
    </Link>
  );
}

/** Greeting with company name and one status line. The gradient is used here only: a thin band on top. */
export function Greeting({ name, line, loading }: { name: string; line: string; loading?: boolean }) {
  const greeting = useGreeting();
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
      <div className="px-6 py-5">
        {loading ? (
          <>
            <Skeleton className="h-6 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </>
        ) : (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {greeting}, {name}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{line}</p>
          </>
        )}
      </div>
    </div>
  );
}

/** By the visitor's own clock. Set after mounting (the server does not know it). Night = "Welcome back". */
export function useGreeting(): string {
  const [text, setText] = useState(msg('Welcome back'));
  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) setText(msg('Good morning'));
    else if (h >= 12 && h < 18) setText(msg('Good afternoon'));
    else if (h >= 18) setText(msg('Good evening'));
  }, []);
  return tr(text);
}

export function Panel(props: { title: string; action?: { href: string; label: string } | null; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-white border border-slate-200 rounded-xl p-5 sm:p-6 ${props.className || ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-900">{props.title}</h3>
        {props.action ? (
          <Link href={props.action.href} className="text-sm font-bold text-[var(--primary)] hover:underline">
            {tr(props.action.label)}
          </Link>
        ) : null}
      </div>
      {props.children}
    </section>
  );
}

export function EmptyState(props: { icon: string; text: string; href: string; action: string; link?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center py-6">
      <span className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center mb-3">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-500">{props.icon}</span>
      </span>
      <p className="text-sm text-slate-500 mb-4 max-w-xs">{props.text}</p>
      <Link href={props.href} className={props.link ? 'text-sm font-bold text-[var(--primary)] hover:underline' : 'bg-[var(--primary)] hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-colors'}>
        {props.action}
      </Link>
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i}>
          <Skeleton className="h-4 w-2/3 mb-2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

/** Ids that appear AFTER the first load get the slide-in + highlight class. The first load has no animation. */
export function useFreshIds(ids: string[], ready: boolean): Set<string> {
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const key = ids.join('|');
  useEffect(() => {
    if (!ready) return;
    if (seen.current === null) {
      seen.current = new Set(ids);
      return;
    }
    const added = ids.filter((id) => !seen.current!.has(id));
    if (added.length) {
      added.forEach((id) => seen.current!.add(id));
      setFresh((f) => new Set([...Array.from(f), ...added]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return fresh;
}

/** Pulsing dot, used on "Needs your action". */
export function PingDot() {
  return (
    <span className="relative flex h-2.5 w-2.5" aria-hidden>
      <span className="dk-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
    </span>
  );
}

import { codeLabel } from '../../i18n/labels';

export const ORDER_STEPS = [
  { key: 'NEW', label: msg('New') },
  { key: 'IN_PROGRESS', label: msg('In progress') },
  { key: 'DELIVERED', label: msg('Delivered') },
  { key: 'COMPLETED', label: msg('Completed') },
];
export const ORDER_BADGE: Record<string, string> = {
  NEW: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  DELIVERED: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
};

/** Four steps. The line fills up to the current step (400ms), the current dot pulses softly. */
export function OrderSteps({ status }: { status: string }) {
  const current = Math.max(0, ORDER_STEPS.findIndex((s) => s.key === status));
  const [on, setOn] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(r);
  }, []);
  const pct = on ? (current / (ORDER_STEPS.length - 1)) * 100 : 0;
  return (
    <div className="relative px-7" role="img" aria-label={tr('Order step {value} of {count}: {label}', { value: current + 1, count: ORDER_STEPS.length, label: codeLabel('order', ORDER_STEPS[current].key) })}>
      <div className="absolute left-7 right-7 top-[7px] h-0.5 bg-slate-200">
        <div className="dk-step-fill h-full bg-[var(--primary)]" style={{ width: `${pct}%` }} />
      </div>
      <ol className="relative flex justify-between">
        {ORDER_STEPS.map((s, i) => (
          <li key={s.key} className="flex flex-col items-center w-0 overflow-visible">
            <span
              className={`h-4 w-4 rounded-full border-2 ${i < current ? 'bg-[var(--primary)] border-[var(--primary)]' : i === current ? 'bg-white border-[var(--primary)] dk-pulse' : 'bg-white border-slate-300'}`}
            />
            <span className={`mt-1.5 text-[11px] whitespace-nowrap ${i === current ? 'font-bold text-slate-900' : 'text-slate-400'}`}>{codeLabel('order', s.key)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Bar chart (CSS). Bars grow once when it scrolls into view. */
export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setVisible(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div ref={ref} className="flex items-end gap-3 h-36" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
          <span className="text-xs font-bold text-slate-700 mb-1 tabular-nums">{d.value}</span>
          <div
            className={`dk-bar ${visible ? 'dk-bar-on' : ''} w-full max-w-[44px] rounded-t-md bg-gradient-to-t from-indigo-500 to-purple-400`}
            style={{ height: `${Math.max(4, (d.value / max) * 100)}%`, minHeight: d.value ? 6 : 3, opacity: d.value ? 1 : 0.3 }}
          />
          <span className="text-[11px] text-slate-500 mt-1.5">{tr(d.label)}</span>
        </div>
      ))}
    </div>
  );
}
