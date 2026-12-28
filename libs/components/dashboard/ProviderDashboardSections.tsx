/** The blocks of the provider dashboard. */
import { oneOf } from '../../graphql/oneOf';
import { Category, ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProviderHeader } from './ProviderHeader';
import { GET_SERVICE_REQUESTS } from '../../../apollo/user/query';
import { StatCard, Greeting, Panel, EmptyState, ListSkeleton, OrderSteps, ORDER_BADGE } from './dashboardWidgets';
import { tr, dateLocale, currency } from '../../i18n';
import { codeLabel } from '../../i18n/labels';
import { categoryLabel } from '../../utils/categories';

const WEEK = 7 * 24 * 3600 * 1000;

const money = (n: number) => currency() + Number(n || 0).toLocaleString();

const thisWeek = (d?: string) => !!d && Date.now() - new Date(d).getTime() < WEEK;

const weekLine = (n: number) => (n > 0 ? tr('+{n} this week', { n }) : null);

const day = (d?: string) => (d ? new Date(d).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' }) : '');

function ProviderDashboardQuotesSent({ quotes, loadingQuotes, pending, accepted, rejected }: Record<'quotes' | 'pending' | 'accepted' | 'rejected', any> & { loadingQuotes: boolean }) {
  return (
    <Panel title={tr('Quotes sent')} action={quotes.length ? { href: '/provider/my-quotes', label: tr('View all') } : null}>
      {loadingQuotes ? (
        <ListSkeleton rows={1} />
      ) : quotes.length === 0 ? (
        <EmptyState icon="request_quote" text={tr('You have not sent a quote yet. Pick an open job and send your first one.')} href="/provider/jobs" action={tr('Browse open jobs')} />
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: tr('Pending'), n: pending.length, status: 'PENDING', cls: 'text-amber-600' },
            { label: tr('Accepted'), n: accepted.length, status: 'ACCEPTED', cls: 'text-emerald-600' },
            { label: tr('Rejected'), n: rejected.length, status: 'REJECTED', cls: 'text-rose-600' },
          ].map((c) => (
            <Link key={c.status} href={`/provider/my-quotes?status=${c.status}`} className="border border-slate-200 hover:border-indigo-300 rounded-lg p-4 text-center transition-colors">
              <p className={`text-2xl font-bold tabular-nums ${c.cls}`}>{c.n}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">{c.label}</p>
            </Link>
          ))}
        </div>
      )}
    </Panel>
  );
}

type ProviderDashboardActiveOrdersProps = Record<'activeOrders' | 'freshOrd' | 'nextStep', any>
  & { loadingOrders: boolean; busyId: string | null };

function ProviderDashboardActiveOrders({ activeOrders, loadingOrders, freshOrd, nextStep, busyId }: ProviderDashboardActiveOrdersProps) {
  return (
    <Panel title={tr('Active orders')} action={activeOrders.length ? { href: '/orders', label: tr('View all') } : null}>
      {loadingOrders ? (
        <ListSkeleton />
      ) : activeOrders.length === 0 ? (
        <EmptyState icon="work" text={tr('No active orders yet. When a buyer accepts your quote, the order appears here.')} href="/provider/jobs" action={tr('Find a job to quote on')} />
      ) : (
        <ul className="space-y-3">
          {activeOrders.slice(0, 3).map((o) => {
            const action = o.orderStatus === 'NEW' ? tr('Start work') : o.orderStatus === 'IN_PROGRESS' ? tr('Mark delivered') : null;
            return (
              <li key={o._id} className={`border border-slate-200 rounded-lg p-4 ${freshOrd.has(o._id) ? 'dk-slide-in' : ''}`}>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{o.orderServiceReqData?.reqTitle || tr('Order')}</p>
                    <p className="text-xs text-slate-500 truncate">{o.orderBuyerOrgData?.organizationName} · {money(o.orderAmount)}</p>
                  </div>
                  <span className={`dk-badge shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${ORDER_BADGE[o.orderStatus]}`}>
                    {codeLabel('order', o.orderStatus)}
                  </span>
                </div>
                <div className="pb-6">
                  <OrderSteps status={o.orderStatus} />
                </div>
                {action ? (
                  <button
                    onClick={() => nextStep(o)}
                    disabled={busyId === o._id}
                    className="w-full sm:w-auto bg-[var(--primary)] hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg font-bold text-xs shadow-sm transition-colors"
                  >
                    {busyId === o._id ? tr('Saving…') : action}
                  </button>
                ) : (
                  <p className="text-xs text-slate-500">{tr('Waiting for the buyer to confirm.')}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

type MatchingRequestsListProps = Record<'newMatches' | 'freshMatch' | 'activeOrders' | 'freshOrd' | 'nextStep', any>
  & { matchReady: boolean; loadingQuotes: boolean; loadingOrders: boolean; busyId: string | null };

function MatchingRequestsList({ newMatches, matchReady, loadingQuotes, freshMatch, activeOrders, loadingOrders, freshOrd, nextStep, busyId }: MatchingRequestsListProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Panel title={tr('New requests matching your categories')} action={newMatches.length ? { href: '/provider/jobs', label: tr('See all jobs') } : null}>
        {!matchReady || loadingQuotes ? (
          <ListSkeleton />
        ) : newMatches.length === 0 ? (
          <EmptyState icon="search" text={tr('No open requests in your categories that you have not quoted yet.')} href="/provider/jobs" action={tr('Browse all jobs')} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {newMatches.slice(0, 4).map((r) => (
              <li key={r._id} className={`py-3 flex items-center gap-3 ${freshMatch.has(r._id) ? 'dk-slide-in' : ''}`}>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-sm text-slate-900 truncate">{r.reqTitle}</span>
                  <span className="block text-xs text-slate-500 truncate">
                    {tr(categoryLabel(r.reqCategory))} · {r.reqBudgetRange || tr('Budget to discuss')}
                    {r.reqDeadline ? tr('· due {value}', { value: day(r.reqDeadline) }) : ''}
                  </span>
                </span>
                <Link href={`/provider/jobs?id=${r._id}`} className="shrink-0 bg-[var(--primary)] hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-xs shadow-sm transition-colors">
                  {tr('Send quote')}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ProviderDashboardActiveOrders activeOrders={activeOrders} loadingOrders={loadingOrders} freshOrd={freshOrd} nextStep={nextStep} busyId={busyId} />
    </div>
  );
}

type UseRequestMatchesArgs = Record<'quotes' | 'client' | 'ctx', any>
  & { categories: string[]; mounted: boolean; orgId: string | undefined };

export function useRequestMatches({ quotes, categories, mounted, orgId, client, ctx }: UseRequestMatchesArgs) {
  const rejected = quotes.filter((q) => q.quoteStatus === 'REJECTED');

  // Open jobs in our categories that we have not quoted yet
  const [matching, setMatching] = useState<any[]>([]);
  const [matchReady, setMatchReady] = useState(false);
  const quotedIds = new Set(quotes.map((q) => q.quoteServiceReqData?._id));
  const catKey = categories.join('|');
  useEffect(() => {
    if (!mounted || !orgId) return;
    let cancelled = false;
    const load = () =>
      Promise.all(
        categories.map((c) =>
          client
            .query({
              query: GET_SERVICE_REQUESTS,
              fetchPolicy: 'network-only',
              context: ctx,
              variables: { input: { page: 1, limit: 20, sort: 'createdAt', sortOrder: SortOrder.desc, search: { reqStatus: ServiceRequestStatus.OPEN, reqCategory: oneOf(Category, c, undefined) } } },
            })
            .then((r) => r.data?.getServiceRequests?.list || [])
            .catch(() => []),
        ),
      ).then((lists) => {
        if (cancelled) return;
        const seen = new Set<string>();
        const all = lists.flat().filter((r: any) => (seen.has(r._id) ? false : (seen.add(r._id), true)));
        setMatching(all.sort((a: any, b: any) => +new Date(b.createdAt) - +new Date(a.createdAt)));
        setMatchReady(true);
      });
    if (categories.length === 0) {
      setMatching([]);
      setMatchReady(true);
      return;
    }
    load();
    const t = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, orgId, catKey]);
  const newMatches = matching.filter((r) => !quotedIds.has(r._id));

  return { newMatches, matchReady, rejected };
}

type ProviderDashboardHeaderProps = Pick<ReturnType<typeof useRequestMatches>, 'matchReady' | 'newMatches' | 'rejected'>
  & Record<'name' | 'activeOrders' | 'pending' | 'earned' | 'freshMatch' | 'freshOrd' | 'nextStep' | 'quotes' | 'accepted', any>
  & { statusLine: string; loadingTop: boolean; loadingOrders: boolean; loadingQuotes: boolean; busyId: string | null };

export function ProviderDashboardHeader({ name, statusLine, loadingTop, loadingOrders, activeOrders, loadingQuotes, pending, matchReady, newMatches, earned, freshMatch, freshOrd, nextStep, busyId, quotes, accepted, rejected }: ProviderDashboardHeaderProps) {
  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      <ProviderHeader title={tr('Dashboard')} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
          <Greeting name={name} line={statusLine} loading={loadingTop} />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard loading={loadingOrders} href="/orders" icon="work" tone="sky" label={tr('Active orders')} value={activeOrders.length}
              sub={weekLine(activeOrders.filter((o) => thisWeek(o.createdAt)).length)} />
            <StatCard loading={loadingQuotes} href="/provider/my-quotes?status=PENDING" icon="request_quote" tone="amber" label={tr('Quotes pending')} value={pending.length}
              sub={weekLine(pending.filter((q) => thisWeek(q.createdAt)).length)} />
            <StatCard loading={!matchReady || loadingQuotes} href="/provider/jobs" icon="description" tone="indigo" label={tr('New matching requests')} value={newMatches.length}
              sub={weekLine(newMatches.filter((r) => thisWeek(r.createdAt)).length)} />
            <StatCard loading={loadingOrders} href="/orders?status=COMPLETED" icon="payments" tone="emerald" label={tr('Earnings tracked')} value={earned} format={money}
              note={tr('Tracked, paid outside the app')} />
          </div>

          <MatchingRequestsList newMatches={newMatches} matchReady={matchReady} loadingQuotes={loadingQuotes} freshMatch={freshMatch} activeOrders={activeOrders} loadingOrders={loadingOrders} freshOrd={freshOrd} nextStep={nextStep} busyId={busyId} />

          <ProviderDashboardQuotesSent quotes={quotes} loadingQuotes={loadingQuotes} pending={pending} accepted={accepted} rejected={rejected} />
        </div>
      </main>
    </div>
  );
}
