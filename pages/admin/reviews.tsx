import { HideableContent } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_REVIEWS } from '../../apollo/admin/query';
import { SET_CONTENT_HIDDEN } from '../../apollo/admin/mutation';
import { AdminShell, useAdminPage } from '../../libs/components/admin/AdminShell';
import { DemoBadge, HiddenBadge } from '../../libs/components/admin/Badges';
import { tr, dateLocale } from '../../libs/i18n';

const LIMIT = 20;

function ReviewVisibilityButton({ r, toggle }: Record<'r' | 'toggle', any>) {
  return (
    <article key={r._id} className={`rounded-xl border bg-white p-4 shadow-sm ${r.isHidden ? 'border-red-300' : 'border-slate-200'}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-bold text-slate-900">{r.organizationName}</p>
        <span className="text-amber-500" aria-label={`${r.rating}/5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
        <HiddenBadge show={r.isHidden} />
        <DemoBadge show={r.isDemo} />
        <span className="ml-auto text-sm text-slate-500">{r.authorNick} · {new Date(r.createdAt).toLocaleDateString(dateLocale())}</span>
      </div>
      {r.comment && <p className="mt-2 whitespace-pre-wrap text-slate-700">{r.comment}</p>}
      <div className="mt-3 flex justify-end">
        <button type="button" onClick={() => toggle(r._id, !r.isHidden)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          {r.isHidden ? tr('Unhide') : tr('Hide')}
        </button>
      </div>
    </article>
  );
}

export default function AdminReviewsPage() {
  const ready = useAdminPage();
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useQuery(GET_ALL_REVIEWS, {
    skip: !ready,
    variables: { input: { page, limit: LIMIT, ...(text && { text }) } },
    fetchPolicy: 'network-only',
  });
  const [setHidden] = useMutation(SET_CONTENT_HIDDEN);
  const reviews: any[] = data?.getAllReviews?.list || [];
  const total: number = data?.getAllReviews?.metaCounter?.[0]?.total || 0;

  const toggle = async (id: string, hidden: boolean) => {
    if (hidden && !confirm(tr('Hide this from other users? Nothing is deleted.'))) return;
    try {
      await setHidden({ variables: { type: HideableContent.REVIEW, id, hidden } });
      await refetch();
    } catch (e: any) {
      alert(tr('Error: {value}', { value: e.message }));
    }
  };

  if (!ready) return null;

  return (
    <AdminShell title={tr('Reviews')} subtitle={tr('Hide abusive reviews. A hidden review also leaves the star rating.')}>
      <input
        type="text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setPage(1);
        }}
        aria-label={tr('Search')}
        placeholder={tr('Company or words in the review')}
        className="mb-6 w-full max-w-md rounded-lg border border-slate-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      {error && <p className="text-red-600">{tr('Error: {value}', { value: error.message })}</p>}
      {loading && <p className="text-slate-500">{tr('Loading...')}</p>}
      {!loading && !error && reviews.length === 0 && <p className="text-slate-500">{tr('No reviews found')}</p>}
      <div className="space-y-3">
        {reviews.map((r) => (
          <ReviewVisibilityButton key={r._id} r={r} toggle={toggle} />
        ))}
      </div>
      {total > LIMIT && (
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">{tr('Previous')}</button>
          <button onClick={() => setPage((p) => p + 1)} disabled={page * LIMIT >= total} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">{tr('Next')}</button>
        </div>
      )}
    </AdminShell>
  );
}
