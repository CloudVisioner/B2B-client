import { SortOrder } from '../libs/graphql/schema.generated';
import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useApolloClient } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { Header } from '../libs/components/dashboard/Header';
import { GET_BUYER_SERVICE_REQUESTS, GET_MY_ORDERS, GET_BUYER_ORGANIZATION, GET_QUOTES_BY_REQUEST } from '../apollo/user/query';
import {
  StatCard, Greeting, Panel, EmptyState, ListSkeleton, Skeleton, useFreshIds, PingDot, OrderSteps, ORDER_BADGE,
  BarChart,
} from '../libs/components/dashboard/dashboardWidgets';
import RateProvider, { RateTarget } from '../libs/components/common/RateProvider';
import { tr, msg, dateLocale, currency } from '../libs/i18n';

/* ═══════════════════════════════════════════════════════════
   Buyer dashboard. Real data only:
   - request counts: backend metaCounter (same numbers as "My Service Requests")
   - orders: getMyOrders; quotes to review: PENDING quotes on our OPEN requests
   ═══════════════════════════════════════════════════════════ */
import { codeLabel } from '../libs/i18n/labels';

const WEEK = 7 * 24 * 3600 * 1000;
const money = (n: number) => currency() + Number(n || 0).toLocaleString();
const day = (d?: string) => (d ? new Date(d).toLocaleDateString(dateLocale()) : '');
const thisWeek = (d?: string) => !!d && Date.now() - new Date(d).getTime() < WEEK;
const weekLine = (n: number) => (n > 0 ? tr('+{n} this week', { n }) : null);
const quoteCount = (n: number) => tr(n === 1 ? msg('{n} quote') : msg('{n} quotes'), { n });

const REQ_STYLE: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600',
  OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  ACTIVE: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  COMPLETED: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600',
};

function ActionItemsRow({ actionItems, actionCount, freshQuote }: Record<'actionItems' | 'freshQuote', any> & { actionCount: number }) {
  return (
    actionItems.length > 0 && (
      <section className="bg-amber-50 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-3">
          <PingDot />
          <h3 className="text-base font-bold text-slate-900">{tr('Needs your action')}</h3>
          <span className="text-xs font-bold text-amber-700 dark:text-amber-300">{actionCount}</span>
        </div>
        <ul className="divide-y divide-amber-200/70 dark:divide-amber-500/20">
          {actionItems.slice(0, 4).map((it) => (
            <li key={it.id} className={`py-2.5 ${freshQuote.has(it.id) ? 'dk-slide-in' : ''}`}>
              <Link href={it.href} className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-1 group">
                <span translate="no" className="notranslate material-symbols-outlined text-amber-600 dark:text-amber-300">{it.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-slate-900 truncate">{it.text}</span>
                  {it.sub ? <span className="block text-xs text-slate-500 truncate">{it.sub}</span> : null}
                </span>
                <span className="shrink-0 ml-9 sm:ml-0 text-sm font-bold text-[var(--primary)] group-hover:underline">{it.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        {actionItems.length > 4 && (
          <Link href="/service-requests?status=open" className="inline-block mt-2 text-sm font-bold text-[var(--primary)] hover:underline">{tr('and {value} more', { value: actionItems.length - 4 })}</Link>
        )}
      </section>
    )
  );
}

function DashboardActivityAndActions({ loadingMain, chart, requests }: Record<'chart' | 'requests', any> & { loadingMain: boolean }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Panel title={tr('Requests per month')} className="lg:col-span-2">
        {loadingMain ? (
          <Skeleton className="h-36 w-full" />
        ) : chart.enough ? (
          <BarChart data={chart.months} />
        ) : (
          <EmptyState link icon="bar_chart" text={tr('Not enough activity for a chart yet. It appears after you post a few requests over a couple of months.')} href="/post-job" action={tr('Post a request')} />
        )}
      </Panel>
      <Panel title={tr('Quick actions')}>
        <div className="flex flex-col gap-3">
          {requests.length > 0 && (
            <Link href="/post-job" className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-5 py-3 rounded-lg font-bold text-sm shadow-sm flex items-center gap-2 transition-colors">
            <span translate="no" className="notranslate material-symbols-outlined text-lg">add</span>{tr('Post New Request')}
          </Link>
          )}
          <Link href="/service-requests" className="px-5 py-3 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-bold text-slate-700 flex items-center gap-2 transition-colors">
            <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>{tr('Manage Requests')}
          </Link>
          <Link href="/marketplace" className="px-5 py-3 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-bold text-slate-700 flex items-center gap-2 transition-colors">
            <span translate="no" className="notranslate material-symbols-outlined text-lg">groups</span>{tr('Browse Providers')}
          </Link>
        </div>
      </Panel>
    </div>
  );
}

type DashboardRecentListsProps = Record<'requests' | 'freshReq' | 'activeOrders' | 'freshOrd', any>
  & { loadingMain: boolean; loadingOrders: boolean };

function DashboardRecentLists({ requests, loadingMain, freshReq, activeOrders, loadingOrders, freshOrd }: DashboardRecentListsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Panel title={tr('Recent requests')} action={requests.length ? { href: '/service-requests', label: tr('View all') } : null}>
        {loadingMain ? (
          <ListSkeleton />
        ) : requests.length === 0 ? (
          <EmptyState link icon="description" text={tr('You have not posted a request yet. Describe what you need and providers will send quotes.')} href="/post-job" action={tr('Post your first request')} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {requests.slice(0, 3).map((r) => (
              <li key={r._id} className={freshReq.has(r._id) ? 'dk-slide-in' : ''}>
                <Link href="/service-requests" className="flex items-center justify-between gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="min-w-0">
                    <span className="block font-bold text-sm text-slate-900 truncate">{r.reqTitle}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{tr('Posted {value}{value2}', { value: day(r.createdAt), value2: r.reqTotalQuotes > 0 ? ` · ${quoteCount(r.reqTotalQuotes)}` : '' })}</span>
                  </span>
                  <span className={`dk-badge shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${REQ_STYLE[r.reqStatus] || REQ_STYLE.DRAFT}`}>
                    {codeLabel('request', r.reqStatus)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={tr('Active orders')} action={activeOrders.length ? { href: '/orders', label: tr('View all') } : null}>
        {loadingOrders ? (
          <ListSkeleton />
        ) : activeOrders.length === 0 ? (
          <EmptyState link icon="work" text={tr('No active orders. When you accept a quote, the order shows up here.')} href="/marketplace" action={tr('Browse providers')} />
        ) : (
          <ul className="space-y-3">
            {activeOrders.slice(0, 3).map((o) => (
              <li key={o._id} className={freshOrd.has(o._id) ? 'dk-slide-in rounded-lg' : ''}>
                <Link href="/orders" className="block border border-slate-200 hover:border-indigo-300 rounded-lg p-4 pb-9 transition-colors">
                  <span className="flex items-start justify-between gap-3 mb-4">
                    <span className="min-w-0">
                      <span className="block font-bold text-sm text-slate-900 truncate">{o.orderServiceReqData?.reqTitle || tr('Order')}</span>
                      <span className="block text-xs text-slate-500 truncate">{o.orderProviderOrgData?.organizationName}</span>
                    </span>
                    <span className={`dk-badge shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${ORDER_BADGE[o.orderStatus]}`}>
                      {codeLabel('order', o.orderStatus)}
                    </span>
                  </span>
                  <OrderSteps status={o.orderStatus} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

type DashboardNeedsYourActionProps = Record<'company' | 'actionItems' | 'freshQuote' | 'unrated' | 'setRating' | 'meta' | 'openRequests' | 'pendingQuotes' | 'activeOrders' | 'completedOrders' | 'requests' | 'freshReq' | 'freshOrd' | 'chart', any>
  & { statusLine: string; loadingMain: boolean; actionCount: number; quotesReady: boolean; loadingOrders: boolean };

function DashboardNeedsYourAction({ company, statusLine, loadingMain, actionItems, actionCount, freshQuote, unrated, setRating, meta, openRequests, quotesReady, pendingQuotes, activeOrders, loadingOrders, completedOrders, requests, freshReq, freshOrd, chart }: DashboardNeedsYourActionProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        <Greeting name={company} line={statusLine} loading={loadingMain} />

        {/* Needs your action: hidden when empty */}
        <ActionItemsRow actionItems={actionItems} actionCount={actionCount} freshQuote={freshQuote} />

        {unrated.length > 0 && (
          <Panel title={tr('Rate your providers')} action={{ href: '/orders?status=COMPLETED', label: tr('View all') }}>
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {unrated.slice(0, 3).map((o) => (
                <li key={o._id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-slate-900">{o.orderProviderOrgData?.organizationName}</span>
                    <span className="block truncate text-xs text-slate-500">{o.orderServiceReqData?.reqTitle}</span>
                  </span>
                  <button type="button" onClick={() => setRating({ orgId: o.orderProviderOrgData._id, name: o.orderProviderOrgData.organizationName })} className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600">
                    {tr('Rate this provider')}
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard loading={loadingMain} href="/service-requests?status=open" icon="description" tone="indigo" label={tr('Open requests')}
            value={meta?.open ?? 0} sub={weekLine(openRequests.filter((r) => thisWeek(r.createdAt)).length)} />
          <StatCard loading={loadingMain || !quotesReady} href="/service-requests?status=open" icon="request_quote" tone="amber" label={tr('Quotes waiting')}
            value={pendingQuotes.length} sub={weekLine(pendingQuotes.filter((q) => thisWeek(q.createdAt)).length)} />
          <StatCard loading={loadingMain} href="/service-requests?status=active" icon="work" tone="sky" label={tr('Active orders')}
            value={meta?.inProgress ?? 0} sub={weekLine(activeOrders.filter((o) => thisWeek(o.createdAt)).length)} />
          <StatCard loading={loadingOrders} href="/orders?status=COMPLETED" icon="task_alt" tone="emerald" label={tr('Completed')}
            value={completedOrders.length} sub={weekLine(completedOrders.filter((o) => thisWeek(o.updatedAt)).length)} />
        </div>

        {/* Recent requests + Active orders */}
        <DashboardRecentLists requests={requests} loadingMain={loadingMain} freshReq={freshReq} activeOrders={activeOrders} loadingOrders={loadingOrders} freshOrd={freshOrd} />

        {/* Activity chart + quick actions */}
        <DashboardActivityAndActions loadingMain={loadingMain} chart={chart} requests={requests} />
      </div>
    </main>
  );
}

function useDashboardSummary({ requests, reqData, client, ctx }: Record<'requests' | 'reqData' | 'client' | 'ctx', any>) {
  const openRequests = requests.filter((r) => r.reqStatus === 'OPEN');

  // Quotes to review = PENDING quotes on our OPEN requests
  const [pendingQuotes, setPendingQuotes] = useState<any[]>([]);
  const [quotesReady, setQuotesReady] = useState(false);
  const quoteKey = openRequests.map((r) => `${r._id}:${r.reqTotalQuotes || 0}`).join('|');
  useEffect(() => {
    if (!reqData) return;
    const withQuotes = openRequests.filter((r) => (r.reqTotalQuotes || 0) > 0).slice(0, 10);
    let cancelled = false;
    Promise.all(
      withQuotes.map((r) =>
        client
          .query({ query: GET_QUOTES_BY_REQUEST, variables: { requestId: r._id }, fetchPolicy: 'network-only', context: ctx })
          .then((res) => (res.data?.getQuotesByRequest || []).filter((q: any) => q.quoteStatus === 'PENDING').map((q: any) => ({ ...q, req: r })))
          .catch(() => []),
      ),
    ).then((lists) => {
      if (cancelled) return;
      setPendingQuotes(lists.flat().sort((a: any, b: any) => +new Date(b.createdAt) - +new Date(a.createdAt)));
      setQuotesReady(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, !!reqData]);

  // Requests per month, last 6 months (real createdAt dates)
  const chart = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString(dateLocale(), { month: 'short' }), value: 0 };
    });
    requests.forEach((r) => {
      const d = new Date(r.createdAt);
      const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (m) m.value += 1;
    });
    const total = months.reduce((a, m) => a + m.value, 0);
    return { months, enough: total >= 3 && months.filter((m) => m.value > 0).length >= 2 };
  }, [requests]);

  return { pendingQuotes, quotesReady, openRequests, chart };
}

export default function DashboardPage() {
  const router = useRouter();
  const client = useApolloClient();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const ctx = { headers: isLoggedIn() ? getHeaders() : {} };

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login');
    else if (getTokenRole() === 'PROVIDER') router.replace('/provider/dashboard'); // buyer pages only
  }, [router]);

  const { data: orgData } = useQuery(GET_BUYER_ORGANIZATION, { skip: !isLoggedIn(), fetchPolicy: 'cache-first', errorPolicy: 'all', context: ctx });
  const { data: reqData, loading: reqLoading } = useQuery(GET_BUYER_SERVICE_REQUESTS, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    pollInterval: 30000,
    context: ctx,
    variables: { input: { limit: 100, sortBy: 'createdAt', sortOrder: SortOrder.desc } },
  });
  const { data: ordData, loading: ordLoading } = useQuery(GET_MY_ORDERS, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    pollInterval: 30000,
    context: ctx,
    variables: { input: { page: 1, limit: 100 } },
  });

  const requests: any[] = reqData?.getBuyerServiceRequests?.list || [];
  const meta = reqData?.getBuyerServiceRequests?.metaCounter;
  const orders: any[] = ordData?.getMyOrders?.list || [];
  const activeOrders = orders.filter((o) => ['NEW', 'IN_PROGRESS', 'DELIVERED'].includes(o.orderStatus));
  const deliveries = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const completedOrders = orders.filter((o) => o.orderStatus === 'COMPLETED');
  // One line per provider still waiting for a rating.
  const unrated = [...new Map(orders.filter((o) => o.canRate).map((o) => [o.orderProviderOrgData?._id, o])).values()];
  const [rating, setRating] = useState<RateTarget | null>(null);
  const { pendingQuotes, quotesReady, openRequests, chart } = useDashboardSummary({ requests, reqData, client, ctx });

  const loadingMain = !reqData && reqLoading;
  const loadingOrders = !ordData && ordLoading;
  const freshReq = useFreshIds(requests.slice(0, 3).map((r) => r._id), !loadingMain);
  const freshOrd = useFreshIds(activeOrders.map((o) => o._id), !loadingOrders);
  const freshQuote = useFreshIds(pendingQuotes.map((q) => q._id), quotesReady);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="hidden lg:block w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }
  if (!isLoggedIn()) return null;

  const company = orgData?.getBuyerOrganization?.organizationName || currentUser?.userNick || tr('there');
  const actionCount = pendingQuotes.length + deliveries.length;
  const statusLine = loadingMain
    ? ''
    : pendingQuotes.length > 0
    ? deliveries.length
      ? tr('Quotes waiting for you: {quotes}. Deliveries to approve: {deliveries}.', { quotes: pendingQuotes.length, deliveries: deliveries.length })
      : tr('Quotes waiting for you: {quotes}.', { quotes: pendingQuotes.length })
    : deliveries.length > 0
    ? tr('Deliveries to approve: {deliveries}.', { deliveries: deliveries.length })
    : (meta?.open || 0) > 0
    ? tr('Open requests waiting for quotes: {n}. Nothing needs your action right now.', { n: meta.open })
    : tr('Post a request to start receiving quotes.');

  const actionItems = [
    ...pendingQuotes.map((q) => ({
      id: q._id,
      icon: 'request_quote',
      text: tr('{value} quoted {value2}', { value: q.quoteProviderOrgData?.organizationName || tr('A provider'), value2: money(q.quoteAmount) }),
      sub: q.req?.reqTitle,
      href: `/service-requests?quoteId=${q._id}`,
      label: tr('Review quote'),
    })),
    ...deliveries.map((o) => ({
      id: o._id,
      icon: 'inventory_2',
      text: tr('{value} delivered the work', { value: o.orderProviderOrgData?.organizationName || tr('Your provider') }),
      sub: o.orderServiceReqData?.reqTitle,
      href: '/orders?status=DELIVERED',
      label: tr('Approve delivery'),
    })),
  ];

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header title={tr('Dashboard')} subtitle={tr('Overview of your service requests and activity')} />
        <DashboardNeedsYourAction company={company} statusLine={statusLine} loadingMain={loadingMain} actionItems={actionItems} actionCount={actionCount} freshQuote={freshQuote} unrated={unrated} setRating={setRating} meta={meta} openRequests={openRequests} quotesReady={quotesReady} pendingQuotes={pendingQuotes} activeOrders={activeOrders} loadingOrders={loadingOrders} completedOrders={completedOrders} requests={requests} freshReq={freshReq} freshOrd={freshOrd} chart={chart} />
      </div>
      {rating && <RateProvider target={rating} onClose={() => setRating(null)} />}
    </div>
  );
}
