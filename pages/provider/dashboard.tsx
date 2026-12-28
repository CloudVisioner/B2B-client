import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation, useApolloClient } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn } from '../../libs/auth';
import { getHeaders } from '../../apollo/utils';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { GET_PROVIDER_ORGANIZATION, GET_QUOTES_BY_ORGANIZATION, GET_MY_ORDERS } from '../../apollo/user/query';
import { START_ORDER, DELIVER_ORDER } from '../../apollo/user/mutation';
import { showToast, toastError } from '../../libs/utils/toast';
import { useFreshIds } from '../../libs/components/dashboard/dashboardWidgets';
import { tr } from '../../libs/i18n';

/* ═══════════════════════════════════════════════════════════
   Provider dashboard. Real data only:
   quotes (getQuotesByOrganization), orders (getMyOrders), open jobs in our categories (getServiceRequests).
   Earnings = sum of orderAmount of COMPLETED orders. Payments happen outside the app.
   ═══════════════════════════════════════════════════════════ */
import { useRequestMatches, ProviderDashboardHeader } from '@/libs/components/dashboard/ProviderDashboardSections';

type UseNextStepArgs = Record<'startOrder' | 'deliverOrder' | 'refetchOrders', any>
  & { setBusyId: React.Dispatch<React.SetStateAction<string | null>> };

function useNextStep({ setBusyId, startOrder, deliverOrder, refetchOrders }: UseNextStepArgs) {
  const nextStep = async (o: any) => {
    setBusyId(o._id);
    try {
      if (o.orderStatus === 'NEW') {
        await startOrder({ variables: { orderId: o._id } });
        showToast(tr('Work started. The buyer can see the new status.'), 'success');
      } else if (o.orderStatus === 'IN_PROGRESS') {
        await deliverOrder({ variables: { orderId: o._id } });
        showToast(tr('Marked as delivered. The buyer will confirm it.'), 'success');
      }
      await refetchOrders();
    } catch (e) {
      toastError(e, tr('Could not change the order status.'));
    } finally {
      setBusyId(null);
    }
  };

  return { nextStep };
}

function useProviderDashboardData({ ctx, mounted, client }: Record<'ctx' | 'client', any> & { mounted: boolean }) {
  const { data: orgData } = useQuery(GET_PROVIDER_ORGANIZATION, { skip: !isLoggedIn(), fetchPolicy: 'cache-first', context: ctx });
  const org = orgData?.getProviderOrganization;
  const orgId: string | undefined = org?._id;
  const categories: string[] = org?.categoryId || [];

  const { data: quotesData, loading: quotesLoading } = useQuery(GET_QUOTES_BY_ORGANIZATION, {
    skip: !isLoggedIn() || !orgId || !mounted,
    fetchPolicy: 'cache-and-network',
    pollInterval: 30000,
    context: ctx,
    variables: { orgId: orgId || '' },
  });
  const { data: ordData, loading: ordLoading, refetch: refetchOrders } = useQuery(GET_MY_ORDERS, {
    skip: !isLoggedIn() || !mounted,
    fetchPolicy: 'cache-and-network',
    pollInterval: 30000,
    context: ctx,
    variables: { input: { page: 1, limit: 100 } },
  });
  const [startOrder] = useMutation(START_ORDER, { context: ctx });
  const [deliverOrder] = useMutation(DELIVER_ORDER, { context: ctx });

  const quotes: any[] = quotesData?.getQuotesByOrganization || [];
  const orders: any[] = ordData?.getMyOrders?.list || [];
  const activeOrders = orders.filter((o) => ['NEW', 'IN_PROGRESS', 'DELIVERED'].includes(o.orderStatus));
  const completed = orders.filter((o) => o.orderStatus === 'COMPLETED');
  const earned = completed.reduce((sum, o) => sum + Number(o.orderAmount || 0), 0);
  const pending = quotes.filter((q) => q.quoteStatus === 'PENDING');
  const accepted = quotes.filter((q) => q.quoteStatus === 'ACCEPTED');
  const { newMatches, matchReady, rejected } = useRequestMatches({ quotes, categories, mounted, orgId, client, ctx });

  const loadingQuotes = !quotesData && quotesLoading;
  const loadingOrders = !ordData && ordLoading;
  const freshMatch = useFreshIds(newMatches.map((r) => r._id), matchReady && !loadingQuotes);
  const freshOrd = useFreshIds(activeOrders.map((o) => o._id), !loadingOrders);

  return { startOrder, deliverOrder, refetchOrders, org, matchReady, categories, loadingQuotes, newMatches, activeOrders, loadingOrders, pending, earned, freshMatch, freshOrd, quotes, accepted, rejected };
}

export default function ProviderDashboardPage() {
  const router = useRouter();
  const client = useApolloClient();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const ctx = { headers: isLoggedIn() ? getHeaders() : {} };

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/login?reason=login');
      return;
    }
    const role = currentUser?.userRole;
    if (role && role !== 'PROVIDER' && role !== 'provider') router.push('/dashboard');
  }, [router, currentUser]);

  const { startOrder, deliverOrder, refetchOrders, org, matchReady, categories, loadingQuotes, newMatches, activeOrders, loadingOrders, pending, earned, freshMatch, freshOrd, quotes, accepted, rejected } = useProviderDashboardData({ ctx, mounted, client });

  const { nextStep } = useNextStep({ setBusyId, startOrder, deliverOrder, refetchOrders });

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
  const role = currentUser?.userRole;
  if (role && role !== 'PROVIDER' && role !== 'provider') return null;

  const name = org?.organizationName || currentUser?.userNick || tr('there');
  const loadingTop = !org || (!matchReady && categories.length > 0) || loadingQuotes;
  const statusLine = loadingTop
    ? ''
    : newMatches.length > 0
    ? tr('New requests matching your categories: {n}.', { n: newMatches.length })
    : activeOrders.length > 0
    ? tr('Active orders: {n}.', { n: activeOrders.length })
    : tr('No new requests in your categories right now.');

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <ProviderSidebar />
      <ProviderDashboardHeader name={name} statusLine={statusLine} loadingTop={loadingTop} loadingOrders={loadingOrders} activeOrders={activeOrders} loadingQuotes={loadingQuotes} pending={pending} matchReady={matchReady} newMatches={newMatches} earned={earned} freshMatch={freshMatch} freshOrd={freshOrd} nextStep={nextStep} busyId={busyId} quotes={quotes} accepted={accepted} rejected={rejected} />
    </div>
  );
}
