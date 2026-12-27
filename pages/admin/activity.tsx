import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_AUDIT_LOGS } from '../../apollo/admin/query';
import { AdminShell, useAdminPage } from '../../libs/components/admin/AdminShell';
import { tr, msg, dateLocale } from '../../libs/i18n';

const LIMIT = 25;

const ACTIONS: Record<string, string> = {
  USER_SUSPENDED: msg('Suspended a user'),
  USER_ACTIVATED: msg('Activated a user'),
  USER_MADE_ADMIN: msg('Made a user an admin'),
  USER_ADMIN_REMOVED: msg('Removed an admin role'),
  ORG_APPROVED: msg('Approved a company'),
  ORG_REJECTED: msg('Rejected a company'),
  ORG_SUSPENDED: msg('Suspended a company'),
  ORG_ACTIVATED: msg('Activated a company'),
  CONTENT_HIDDEN: msg('Hid content'),
  CONTENT_UNHIDDEN: msg('Showed content again'),
  REQUEST_CLOSED: msg('Closed a request'),
  REQUEST_FLAGGED: msg('Flagged a request'),
  QUOTE_FLAGGED: msg('Flagged a quote'),
  ORDER_STATUS_CHANGED: msg('Changed an order status'),
  ORDER_NOTES_ADDED: msg('Added an order note'),
  ARTICLE_CREATED: msg('Created an article'),
  ARTICLE_UPDATED: msg('Edited an article'),
  ARTICLE_PUBLISHED: msg('Published an article'),
  ARTICLE_UNPUBLISHED: msg('Unpublished an article'),
  ARTICLE_DELETED: msg('Deleted an article'),
  FAQ_CREATED: msg('Created a FAQ'),
  FAQ_UPDATED: msg('Edited a FAQ'),
  FAQ_DELETED: msg('Deleted a FAQ'),
  SUPPORT_DONE: msg('Marked a message as done'),
  SUPPORT_REOPENED: msg('Reopened a message'),
};

export default function AdminActivityPage() {
  const ready = useAdminPage();
  const [page, setPage] = useState(1);
  const { data, loading, error } = useQuery(GET_AUDIT_LOGS, { skip: !ready, variables: { input: { page, limit: LIMIT } }, fetchPolicy: 'network-only' });
  const logs: any[] = data?.getAuditLogs?.list || [];
  const total: number = data?.getAuditLogs?.metaCounter?.[0]?.total || 0;
  if (!ready) return null;

  return (
    <AdminShell title={tr('Activity Log')} subtitle={tr('What admins changed, newest first.')}>
      {error && <p className="text-red-600">{tr('Error: {value}', { value: error.message })}</p>}
      {loading && <p className="text-slate-500">{tr('Loading...')}</p>}
      {!loading && !error && logs.length === 0 && <p className="text-slate-500">{tr('Nothing yet.')}</p>}
      {logs.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
          {logs.map((l) => (
            <li key={l._id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-3">
              <span className="font-semibold text-slate-900">{ACTIONS[l.action] ? tr(ACTIONS[l.action]) : l.action}</span>
              <span className="min-w-0 break-words text-slate-600">{l.targetName}</span>
              <span className="ml-auto whitespace-nowrap text-sm text-slate-500">{l.adminUser?.userNick} · {new Date(l.timestamp).toLocaleString(dateLocale())}</span>
            </li>
          ))}
        </ul>
      )}
      {total > LIMIT && (
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">{tr('Previous')}</button>
          <button onClick={() => setPage((p) => p + 1)} disabled={page * LIMIT >= total} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">{tr('Next')}</button>
        </div>
      )}
    </AdminShell>
  );
}
