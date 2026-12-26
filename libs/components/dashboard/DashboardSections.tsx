import React from 'react';
import Link from 'next/link';

/** Recent requests + Active orders for the buyer dashboard. Same card style as the rest of the dashboard. */

const REQ_LABEL: Record<string, string> = {
  DRAFT: 'Draft', OPEN: 'Open', ACTIVE: 'Active', COMPLETED: 'Completed', CLOSED: 'Closed', CANCELLED: 'Cancelled',
};
const REQ_STYLE: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
  OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ACTIVE: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-purple-50 text-purple-700 border-purple-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};
const STEPS = [
  { key: 'NEW', label: 'New' },
  { key: 'IN_PROGRESS', label: 'In progress' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'COMPLETED', label: 'Completed' },
];
export const OPEN_ORDER_STATUSES = ['NEW', 'IN_PROGRESS', 'DELIVERED'];

const day = (d?: string) => (d ? new Date(d).toLocaleDateString() : '');

function Empty({ icon, text, href, action }: { icon: string; text: string; href: string; action: string }) {
  return (
    <div className="flex flex-col items-center text-center py-8">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-slate-500">{icon}</span>
      </div>
      <p className="text-sm text-slate-500 mb-4 max-w-xs">{text}</p>
      <Link href={href} className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm">
        {action}
      </Link>
    </div>
  );
}

export function RecentRequests({ requests }: { requests: any[] }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-900">Recent requests</h3>
        {requests.length > 0 && (
          <Link href="/service-requests" className="text-sm font-bold text-[var(--primary)] hover:underline">View all</Link>
        )}
      </div>
      {requests.length === 0 ? (
        <Empty icon="description" text="You have not posted a request yet. Describe what you need and providers will send quotes." href="/post-job" action="Post your first request" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.map((r) => (
            <li key={r._id}>
              <Link href="/service-requests" className="flex items-center justify-between gap-4 py-3.5 hover:bg-slate-50 -mx-3 px-3 rounded-lg transition-colors">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 truncate">{r.reqTitle}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Posted {day(r.createdAt)}
                    {r.reqTotalQuotes > 0 ? ` · ${r.reqTotalQuotes} quote${r.reqTotalQuotes === 1 ? '' : 's'}` : ''}
                  </p>
                </div>
                <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${REQ_STYLE[r.reqStatus] || REQ_STYLE.DRAFT}`}>
                  {REQ_LABEL[r.reqStatus] || r.reqStatus}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ActiveOrders({ orders }: { orders: any[] }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-900">Active orders</h3>
        {orders.length > 0 && <Link href="/orders" className="text-sm font-bold text-[var(--primary)] hover:underline">View all</Link>}
      </div>
      {orders.length === 0 ? (
        <Empty icon="work" text="No active orders. When you accept a quote, the order shows up here." href="/marketplace" action="Browse providers" />
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const current = STEPS.findIndex((s) => s.key === o.orderStatus);
            return (
              <li key={o._id}>
                <Link href="/orders" className="block border border-slate-200 hover:border-slate-300 rounded-lg p-4 transition-colors">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="font-bold text-sm text-slate-900 truncate">{o.orderServiceReqData?.reqTitle || 'Order'}</p>
                    <p className="text-xs text-slate-500 shrink-0">{o.orderProviderOrgData?.organizationName}</p>
                  </div>
                  <ol className="flex items-center gap-1.5" aria-label="Order progress">
                    {STEPS.map((s, i) => (
                      <li key={s.key} className="flex-1 min-w-0">
                        <div className={`h-1.5 rounded-full ${i <= current ? 'bg-[var(--primary)]' : 'bg-slate-200'}`} />
                        <p className={`mt-1.5 text-[11px] truncate ${i === current ? 'font-bold text-slate-900' : 'text-slate-400'}`}>{s.label}</p>
                      </li>
                    ))}
                  </ol>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
