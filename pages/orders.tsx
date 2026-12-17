import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { Header } from '../libs/components/dashboard/Header';
import { ProviderSidebar } from '../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../libs/components/dashboard/ProviderHeader';
import { GET_MY_ORDERS } from '../apollo/user/query';
import { CANCEL_ORDER, COMPLETE_ORDER, DELIVER_ORDER, START_ORDER } from '../apollo/user/mutation';

/**
 * Orders page for buyers and providers (real data, no payments).
 * Flow: NEW -> IN_PROGRESS -> DELIVERED -> COMPLETED, or NEW -> CANCELLED.
 *   provider: Start work (NEW), Mark delivered (IN_PROGRESS)
 *   buyer:    Cancel order (NEW), Confirm completed (DELIVERED)
 * Buttons are shown only when the step is allowed. The backend checks everything again.
 */

type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | string;

const STATUS_LABEL: Record<string, string> = {
  NEW: 'New',
  IN_PROGRESS: 'In progress',
  DELIVERED: 'Delivered',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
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

const money = (n: number | null | undefined) => '$' + Number(n || 0).toLocaleString();
const day = (d: string | null | undefined) => (d ? new Date(d).toLocaleDateString() : '');

/** Which main button does this role get at this status? (Same rules as the backend.) */
function actionFor(role: string, status: OrderStatus): { label: string; kind: 'start' | 'deliver' | 'complete' } | null {
  if (role === 'PROVIDER') {
    if (status === 'NEW') return { label: 'Start work', kind: 'start' };
    if (status === 'IN_PROGRESS') return { label: 'Mark as delivered', kind: 'deliver' };
  }
  if (role === 'BUYER') {
    if (status === 'DELIVERED') return { label: 'Confirm completed', kind: 'complete' };
  }
  return null;
}

function waitingText(role: string, status: OrderStatus): string {
  if (role === 'BUYER') {
    if (status === 'NEW') return 'Waiting for the provider to start.';
    if (status === 'IN_PROGRESS') return 'The provider is working on it.';
  }
  if (role === 'PROVIDER') {
    if (status === 'DELIVERED') return 'Waiting for the buyer to confirm.';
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
      {STATUS_LABEL[status] || status}
    </span>
  );
}

function StepLine({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') return <p className="text-xs text-slate-400">This order was cancelled.</p>;
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={i <= current ? 'text-indigo-600' : ''}>{STATUS_LABEL[s]}</span>
          {i < STEPS.length - 1 && <span className={i < current ? 'text-indigo-400' : 'text-slate-300'}>→</span>}
        </li>
      ))}
    </ol>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const role = String(currentUser?.userRole || '').toUpperCase();
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login?reason=login');
  }, [router]);

  const { data, loading, error, refetch } = useQuery(GET_MY_ORDERS, {
    skip: !mounted || !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    variables: { input: { page, limit: PAGE_SIZE, ...(filter !== 'ALL' ? { status: filter } : {}) } },
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const [startOrder] = useMutation(START_ORDER);
  const [deliverOrder] = useMutation(DELIVER_ORDER);
  const [completeOrder] = useMutation(COMPLETE_ORDER);
  const [cancelOrder] = useMutation(CANCEL_ORDER);

  const orders: any[] = data?.getMyOrders?.list || [];
  const total: number = data?.getMyOrders?.metaCounter?.[0]?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const run = async (kind: 'start' | 'deliver' | 'complete' | 'cancel', orderId: string) => {
    const mutate = { start: startOrder, deliver: deliverOrder, complete: completeOrder, cancel: cancelOrder }[kind];
    if (kind === 'cancel' && !window.confirm('Cancel this order? The job will be closed and cannot be reopened.')) return;
    if (kind === 'complete' && !window.confirm('Confirm that the work is done and accepted?')) return;
    setBusyId(orderId);
    setMessage(null);
    try {
      await mutate({ variables: { orderId }, context: { headers: getHeaders() } });
      setMessage({ type: 'ok', text: 'Order updated.' });
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.graphQLErrors?.[0]?.message || 'Could not update the order. Please try again.' });
    } finally {
      setBusyId(null);
      refetch();
    }
  };

  const isProvider = role === 'PROVIDER';
  const Side = isProvider ? ProviderSidebar : Sidebar;

  if (!mounted) {
    return <div className="flex h-screen w-full bg-slate-50" />;
  }
  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <Side />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {isProvider ? (
          <ProviderHeader title="Orders" />
        ) : (
          <Header title="My Orders" subtitle="Follow the work from accepted quote to completed" />
        )}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
              Payment is arranged outside the app. Orders only track the status of the work.
            </div>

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
                  {f === 'ALL' ? 'All' : STATUS_LABEL[f]}
                </button>
              ))}
            </div>

            {message && (
              <div
                className={
                  'rounded-lg border px-4 py-3 text-sm ' +
                  (message.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700')
                }
              >
                {message.text}
              </div>
            )}

            {loading && !data && <p className="text-sm text-slate-500">Loading orders…</p>}
            {error && !data && <p className="text-sm text-red-600">Could not load your orders. Please try again later.</p>}

            {!loading && !error && orders.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
                {filter === 'ALL'
                  ? isProvider
                    ? 'No orders yet. An order appears here when a buyer accepts your quote.'
                    : 'No orders yet. An order is created when you accept a quote on one of your jobs.'
                  : 'No orders with this status.'}
              </div>
            )}

            <div className="space-y-4">
              {orders.map((o) => {
                const action = actionFor(role, o.orderStatus);
                const canCancel = role === 'BUYER' && o.orderStatus === 'NEW';
                const waiting = waitingText(role, o.orderStatus);
                const other = isProvider ? o.orderBuyerOrgData?.organizationName : o.orderProviderOrgData?.organizationName;
                return (
                  <div key={o._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900 truncate">{o.orderServiceReqData?.reqTitle || 'Service request'}</h3>
                        <p className="text-sm text-slate-500">
                          {isProvider ? 'Buyer' : 'Provider'}: {other || 'Unknown'} · Order #{String(o._id).slice(-6)} · {day(o.createdAt)}
                        </p>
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
                          {busyId === o._id ? 'Please wait…' : action.label}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          disabled={busyId === o._id}
                          onClick={() => run('cancel', o._id)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel order
                        </button>
                      )}
                      {!action && !canCancel && waiting && <span className="text-sm text-slate-500">{waiting}</span>}
                      {canCancel && <span className="text-xs text-slate-400">You can cancel until the provider starts.</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded border border-slate-200 bg-white text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded border border-slate-200 bg-white text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
