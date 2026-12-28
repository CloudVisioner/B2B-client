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
import { Header } from '../libs/components/dashboard/Header';
import { ProviderSidebar } from '../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../libs/components/dashboard/ProviderHeader';
import { GET_MY_ORDERS } from '../apollo/user/query';
import { showToast, toastError } from '../libs/utils/toast';
import { CANCEL_ORDER, COMPLETE_ORDER, DELIVER_ORDER, START_ORDER } from '../apollo/user/mutation';
import RateProvider, { RateTarget } from '../libs/components/common/RateProvider';
import { openChat } from '../libs/utils/openChat';
import { tr, msg, dateLocale, currency } from '../libs/i18n';

/**
 * Orders page for buyers and providers (real data, no payments).
 * Flow: NEW -> IN_PROGRESS -> DELIVERED -> COMPLETED, or NEW -> CANCELLED.
 *   provider: Start work (NEW), Mark delivered (IN_PROGRESS)
 *   buyer:    Cancel order (NEW), Confirm completed (DELIVERED)
 * Buttons are shown only when the step is allowed. The backend checks everything again.
 */

type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | string;

const STATUS_LABEL: Record<string, string> = {
  NEW: msg('New'),
  IN_PROGRESS: msg('In progress'),
  DELIVERED: msg('Delivered'),
  COMPLETED: msg('Completed'),
  CANCELLED: msg('Cancelled'),
};

const STATUS_STYLE: Record<string, string> = {
  NEW: 'bg-blue-50 text-blue-700 border-blue-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  DELIVERED: 'bg-purple-50 text-purple-700 border-purple-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

const STEPS = ['NEW', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED'];
const FILTERS = ['ALL', 'NEW', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
const PAGE_SIZE = 10;

const money = (n: number | null | undefined) => currency() + Number(n || 0).toLocaleString();
const day = (d: string | null | undefined) => (d ? new Date(d).toLocaleDateString(dateLocale()) : '');

/** Which main button does this role get at this status? (Same rules as the backend.) */
function actionFor(role: string, status: OrderStatus): { label: string; kind: 'start' | 'deliver' | 'complete' } | null {
  if (role === 'PROVIDER') {
    if (status === 'NEW') return { label: tr('Start work'), kind: 'start' };
    if (status === 'IN_PROGRESS') return { label: tr('Mark as delivered'), kind: 'deliver' };
  }
  if (role === 'BUYER') {
    if (status === 'DELIVERED') return { label: tr('Confirm completed'), kind: 'complete' };
  }
  return null;
}

function waitingText(role: string, status: OrderStatus): string {
  if (role === 'BUYER') {
    if (status === 'NEW') return tr('Waiting for the provider to start.');
    if (status === 'IN_PROGRESS') return tr('The provider is working on it.');
  }
  if (role === 'PROVIDER') {
    if (status === 'DELIVERED') return tr('Waiting for the buyer to confirm.');
  }
  return '';
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={
        'px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider border ' + (STATUS_STYLE[status] || STATUS_STYLE.NEW)
      }
    >
      {tr(STATUS_LABEL[status]) || status}
    </span>
  );
}

function StepLine({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') return <p className="text-xs text-slate-400">{tr('This order was cancelled.')}</p>;
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={i <= current ? 'text-indigo-600' : ''}>{tr(STATUS_LABEL[s])}</span>
          {i < STEPS.length - 1 && <span className={i < current ? 'text-indigo-400' : 'text-slate-300'}>→</span>}
        </li>
      ))}
    </ol>
  );
}

type OrderStatusTabsProps = { setFilter: React.Dispatch<React.SetStateAction<string>>; setPage: React.Dispatch<React.SetStateAction<number>>; filter: string };

function OrderStatusTabs({ setFilter, setPage, filter }: OrderStatusTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => {
            setFilter(f);
            setPage(1);
          }}
          className={
            'px-3 py-1.5 rounded-full text-xs font-semibold border ' +
            (filter === f ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50')
          }
        >
          {f === 'ALL' ? tr('All') : tr(STATUS_LABEL[f])}
        </button>
      ))}
    </div>
  );
}

type OrdersPaginationProps = { totalPages: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>> };

function OrdersPagination({ totalPages, page, setPage }: OrdersPaginationProps) {
  return (
    totalPages > 1 && (
      <div className="flex items-center justify-between pt-2">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1.5 rounded border border-slate-200 bg-white text-sm disabled:opacity-40"
        >
          {tr('Previous')}
        </button>
        <span className="text-sm text-slate-500">{tr('Page {page} of {totalPages}', { page: page, totalPages: totalPages })}</span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1.5 rounded border border-slate-200 bg-white text-sm disabled:opacity-40"
        >
          {tr('Next')}
        </button>
      </div>
    )
  );
}

type OrderCardProps = Record<'o' | 'other' | 'action' | 'run' | 'setRating' | 'rateTarget', any>
  & { isProvider: boolean; busyId: string | null; canCancel: boolean; waiting: string };

function OrderCard({ o, isProvider, other, action, busyId, run, setRating, rateTarget, canCancel, waiting }: OrderCardProps) {
  return (
    <div key={o._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 truncate">{o.orderServiceReqData?.reqTitle || tr('Service request')}</h3>
          <p className="text-sm text-slate-500">{tr('{value}: {value2} · Order #{value3} · {value4}', { value: isProvider ? tr('Buyer') : tr('Provider'), value2: other || tr('Unknown'), value3: String(o._id).slice(-6), value4: day(o.createdAt) })}</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-slate-900">{money(o.orderAmount)}</div>
          <StatusBadge status={o.orderStatus} />
        </div>
      </div>

      <div className="mt-4">
        <StepLine status={o.orderStatus} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {action && (
          <button
            disabled={busyId === o._id}
            onClick={() => run(action.kind, o._id)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {busyId === o._id ? tr('Please wait…') : action.label}
          </button>
        )}
        {o.canRate && (
          <button type="button" onClick={() => setRating(rateTarget(o))} className="px-4 py-2 rounded-lg bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 flex items-center gap-1.5">
            <span translate="no" className="notranslate material-symbols-outlined text-sm">star</span>
            {tr('Rate this provider')}
          </button>
        )}
        {o.orderQuoteData?._id && (
          <button type="button" onClick={() => openChat(o.orderQuoteData!._id)} className="px-3 py-1.5 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
            <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
            {tr('Message')}
          </button>
        )}
        {canCancel && (
          <button
            disabled={busyId === o._id}
            onClick={() => run('cancel', o._id)}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            {tr('Cancel order')}
          </button>
        )}
        {!action && !canCancel && waiting && <span className="text-sm text-slate-500">{waiting}</span>}
        {canCancel && <span className="text-xs text-slate-400">{tr('You can cancel until the provider starts.')}</span>}
      </div>
    </div>
  );
}

type OrdersBodyProps = Record<'data' | 'error' | 'orders' | 'run' | 'setRating' | 'rateTarget', any>
  & { isProvider: boolean; setFilter: React.Dispatch<React.SetStateAction<string>>; setPage: React.Dispatch<React.SetStateAction<number>>; filter: string; loading: boolean; role: string; busyId: string | null; totalPages: number; page: number };

function OrdersBody({ isProvider, setFilter, setPage, filter, loading, data, error, orders, role, busyId, run, setRating, rateTarget, totalPages, page }: OrdersBodyProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      {isProvider ? (
        <ProviderHeader title={tr('Orders')} />
      ) : (
        <Header title={tr('My Orders')} subtitle={tr('Follow the work from accepted quote to completed')} />
      )}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            {tr('Payment is arranged outside the app. Orders only track the status of the work.')}
          </div>

          <OrderStatusTabs setFilter={setFilter} setPage={setPage} filter={filter} />

          {loading && !data && <p className="text-sm text-slate-500">{tr('Loading orders…')}</p>}
          {error && !data && <p className="text-sm text-red-600">{tr('Could not load your orders. Please try again later.')}</p>}

          {!loading && !error && orders.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
              {filter === 'ALL'
                ? isProvider
                  ? tr('No orders yet. An order appears here when a buyer accepts your quote.')
                  : tr('No orders yet. An order is created when you accept a quote on one of your jobs.')
                : tr('No orders with this status.')}
            </div>
          )}

          <div className="space-y-4">
            {orders.map((o) => {
              const action = actionFor(role, o.orderStatus);
              const canCancel = role === 'BUYER' && o.orderStatus === 'NEW';
              const waiting = waitingText(role, o.orderStatus);
              const other = isProvider ? o.orderBuyerOrgData?.organizationName : o.orderProviderOrgData?.organizationName;
              return (
                <OrderCard key={o._id} o={o} isProvider={isProvider} other={other} action={action} busyId={busyId} run={run} setRating={setRating} rateTarget={rateTarget} canCancel={canCancel} waiting={waiting} />
              );
            })}
          </div>

          <OrdersPagination totalPages={totalPages} page={page} setPage={setPage} />
        </div>
      </main>
    </div>
  );
}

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
