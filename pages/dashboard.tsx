import { SortOrder } from '../libs/graphql/schema.generated';
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useApolloClient } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { Header } from '../libs/components/dashboard/Header';
import { GET_BUYER_SERVICE_REQUESTS, GET_MY_ORDERS, GET_BUYER_ORGANIZATION, GET_QUOTES_BY_REQUEST } from '../apollo/user/query';
import {
	useFreshIds,
} from '../libs/components/dashboard/dashboardWidgets';
import RateProvider, { RateTarget } from '../libs/components/common/RateProvider';
import { tr, dateLocale, currency } from '../libs/i18n';

/* ═══════════════════════════════════════════════════════════
   Buyer dashboard. Real data only:
   - request counts: backend metaCounter (same numbers as "My Service Requests")
   - orders: getMyOrders; quotes to review: PENDING quotes on our OPEN requests
   ═══════════════════════════════════════════════════════════ */
import { DashboardNeedsYourAction } from '@/libs/components/dashboard/BuyerDashboardSections';
const money = (n: number) => currency() + Number(n || 0).toLocaleString();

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

function dashboardActions({ loadingMain, pendingQuotes, deliveries, meta }: Record<'pendingQuotes' | 'deliveries' | 'meta', any> & { loadingMain: boolean }) {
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

  return { statusLine, actionItems };
}

function useBuyerDashboardData({ ctx, client }: Record<'ctx' | 'client', any>) {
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

  return { orgData, pendingQuotes, deliveries, loadingMain, meta, freshQuote, unrated, setRating, openRequests, quotesReady, activeOrders, loadingOrders, completedOrders, requests, freshReq, freshOrd, chart, rating };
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

  const { orgData, pendingQuotes, deliveries, loadingMain, meta, freshQuote, unrated, setRating, openRequests, quotesReady, activeOrders, loadingOrders, completedOrders, requests, freshReq, freshOrd, chart, rating } = useBuyerDashboardData({ ctx, client });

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
  const { statusLine, actionItems } = dashboardActions({ loadingMain, pendingQuotes, deliveries, meta });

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
