/** Orders of both sides, with the one button each role may press at each step. */
import { oneOf } from '../libs/graphql/oneOf';
import { OrderStatus as ApiOrderStatus } from '../libs/graphql/schema.generated';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { ProviderSidebar } from '../libs/components/dashboard/ProviderSidebar';
import { GET_MY_ORDERS } from '../apollo/user/query';
import { showToast, toastError } from '../libs/utils/toast';
import { CANCEL_ORDER, COMPLETE_ORDER, DELIVER_ORDER, START_ORDER } from '../apollo/user/mutation';
import RateProvider, { RateTarget } from '../libs/components/common/RateProvider';
import { tr } from '../libs/i18n';
import { FILTERS, OrdersBody } from '@/libs/components/orders/OrderSections';
const PAGE_SIZE = 10;

type UseOrderRowActionsArgs = Record<'data' | 'setRating' | 'rateTarget' | 'refetch', any>
  & { setBusyId: React.Dispatch<React.SetStateAction<string | null>> };

function useOrderRowActions({ data, setBusyId, setRating, rateTarget, refetch }: UseOrderRowActionsArgs) {
  const [startOrder] = useMutation(START_ORDER);
  const [deliverOrder] = useMutation(DELIVER_ORDER);
  const [completeOrder] = useMutation(COMPLETE_ORDER);
  const [cancelOrder] = useMutation(CANCEL_ORDER);

  const orders: any[] = data?.getMyOrders?.list || [];
  const total: number = data?.getMyOrders?.metaCounter?.[0]?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const run = async (kind: 'start' | 'deliver' | 'complete' | 'cancel', orderId: string) => {
    const mutate = { start: startOrder, deliver: deliverOrder, complete: completeOrder, cancel: cancelOrder }[kind];
    if (kind === 'cancel' && !window.confirm(tr('Cancel this order? The job will be closed and cannot be reopened.'))) return;
    if (kind === 'complete' && !window.confirm(tr('Confirm that the work is done and accepted?'))) return;
    setBusyId(orderId);
    const order = orders.find((o) => o._id === orderId);
    try {
      const res = await mutate({ variables: { orderId }, context: { headers: getHeaders() } });
      showToast(tr('Order updated.'), 'success');
      // Just marked completed: ask for the rating now.
      if (kind === 'complete' && res.data?.completeOrder?.canRate && order) setRating(rateTarget(order));
    } catch (e: any) {
      toastError(e, tr('We could not update this order. Please try again.'));
    } finally {
      setBusyId(null);
      refetch();
    }
  };

  return { orders, run, totalPages };
}

export default function OrdersPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const role = String(currentUser?.userRole || getTokenRole()).toUpperCase();
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rating, setRating] = useState<RateTarget | null>(null);
  const rateTarget = (o: any): RateTarget => ({ orgId: o.orderProviderOrgData?._id, name: o.orderProviderOrgData?.organizationName || tr('Unknown') });

  // Dashboard cards link here with ?status=COMPLETED (or NEW, IN_PROGRESS, ...)
  useEffect(() => {
    const st = router.query.status;
    if (router.isReady && typeof st === 'string' && FILTERS.includes(st.toUpperCase())) {
      setFilter(st.toUpperCase());
      setPage(1);
    }
  }, [router.isReady, router.query.status]);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login?reason=login');
  }, [router]);

  const { data, loading, error, refetch } = useQuery(GET_MY_ORDERS, {
    skip: !mounted || !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    variables: { input: { page, limit: PAGE_SIZE, status: oneOf(ApiOrderStatus, filter, undefined) } },
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const { orders, run, totalPages } = useOrderRowActions({ data, setBusyId, setRating, rateTarget, refetch });

  const isProvider = role === 'PROVIDER';
  const Side = isProvider ? ProviderSidebar : Sidebar;

  if (!mounted) {
    return <div className="flex h-screen w-full bg-slate-50" />;
  }
  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <Side />
      <OrdersBody isProvider={isProvider} setFilter={setFilter} setPage={setPage} filter={filter} loading={loading} data={data} error={error} orders={orders} role={role} busyId={busyId} run={run} setRating={setRating} rateTarget={rateTarget} totalPages={totalPages} page={page} />
      {rating && <RateProvider target={rating} onClose={() => setRating(null)} />}
    </div>
  );
}
