import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_DASHBOARD_STATISTICS } from '../../apollo/admin/query';
import { AdminShell, useAdminPage } from '../../libs/components/admin/AdminShell';
import { tr, currency, dateLocale } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';

function Tile({ label, value, note, href }: { label: string; value: number; note?: string; href: string }) {
  return (
    <Link href={href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value.toLocaleString()}</p>
      {note && <p className="mt-1 text-sm text-slate-500">{note}</p>}
    </Link>
  );
}

function AdminDashboardRecentRequests({ stats, day }: { day: (value: string) => string; stats: any }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-slate-900">{tr('Recent requests')}</h2>
      {stats.recentServiceRequests.length === 0 && <p className="text-sm text-slate-500">{tr('Nothing yet.')}</p>}
      <ul className="divide-y divide-slate-100">
        {stats.recentServiceRequests.map((r: any) => (
          <li key={r._id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{r.reqTitle}</p>
              <p className="truncate text-xs text-slate-500">{r.reqBuyerOrgData?.organizationName} · {day(r.createdAt)}</p>
            </div>
            <span className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{codeLabel('request', r.reqStatus)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminDashboardPage() {
  const ready = useAdminPage();
  const { data, loading, error } = useQuery(GET_DASHBOARD_STATISTICS, { skip: !ready, pollInterval: 30000, fetchPolicy: 'network-only' });
  const stats = data?.getDashboardStatistics;
  const day = (value: string) => new Date(value).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric' });
  if (!ready) return null;

  const thisWeek = (n: number) => tr('{n} this week', { n });

  return (
    <AdminShell title={tr('Dashboard')} subtitle={tr('Real numbers. Demo data is not counted.')}>
      {error && <p className="text-red-600">{tr('Error: {value}', { value: error.message })}</p>}
      {loading && !stats && <p className="text-slate-500">{tr('Loading...')}</p>}
      {stats && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Tile label={tr('Buyers')} value={stats.buyers} href="/admin/users" />
            <Tile label={tr('Providers')} value={stats.providers} href="/admin/users" />
            <Tile label={tr('New users this week')} value={stats.newUsersWeek} href="/admin/users" />
            <Tile label={tr('Service Requests')} value={stats.requestsTotal} note={thisWeek(stats.requestsWeek)} href="/admin/service-requests" />
            <Tile label={tr('Orders')} value={stats.ordersTotal} note={thisWeek(stats.ordersWeek)} href="/admin/orders" />
            <Tile label={tr('Messages to handle')} value={stats.openMessages} href="/admin/customer-support" />
            <Tile label={tr('Active demos')} value={stats.activeDemos} note={tr('Not counted above')} href="/admin/activity" />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <AdminDashboardRecentRequests stats={stats} day={day} />
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-slate-900">{tr('Recent orders')}</h2>
              {stats.recentOrders.length === 0 && <p className="text-sm text-slate-500">{tr('Nothing yet.')}</p>}
              <ul className="divide-y divide-slate-100">
                {stats.recentOrders.map((o: any) => (
                  <li key={o._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{o.orderBuyerOrgData?.organizationName} → {o.orderProviderOrgData?.organizationName}</p>
                      <p className="truncate text-xs text-slate-500">{currency()}{(o.orderAmount || 0).toLocaleString()} · {day(o.createdAt)}</p>
                    </div>
                    <span className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{codeLabel('order', o.orderStatus)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
