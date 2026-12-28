import { oneOf } from '../../libs/graphql/oneOf';
import { QuoteStatus, HideableContent } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_QUOTES } from '../../apollo/admin/query';
import { SET_CONTENT_HIDDEN } from '../../apollo/admin/mutation';
import { DemoBadge, HiddenBadge } from '../../libs/components/admin/Badges';
import { filterDateToIso, filterDateBounds, filterDateError } from '@/libs/utils/filterDate';
import { tr, currency } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

type AdminQuotesPaginationProps = { limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>>; totalQuotes: any };

function AdminQuotesPagination({ totalQuotes, limit, page, setPage }: AdminQuotesPaginationProps) {
  return (
    totalQuotes > limit && (
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-600">{tr('Showing {value} to {Math} of {totalQuotes} quotes', { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalQuotes), totalQuotes: totalQuotes })}</p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            {tr('Previous')}
          </button>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page * limit >= totalQuotes}
            className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            {tr('Next')}
          </button>
        </div>
      </div>
    )
  );
}

type AdminQuoteFiltersProps = Record<'statusFilter' | 'setStatusFilter', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>> };

function AdminQuoteFilters({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter }: AdminQuoteFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Search')}</label>
        <div className="relative">
          <span translate="no" className="absolute left-3 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400 text-lg">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={tr('Company or request title')}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(oneOf(QuoteStatus, e.target.value, 'all' as const))}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">{tr('All Status')}</option>
          {Object.values(QuoteStatus).map((s) => <option key={s} value={s}>{codeLabel('quote', s)}</option>)}
</select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Date Range')}</label>
        <select
          value={dateRangeFilter}
          onChange={(e) => setDateRangeFilter(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">{tr('All Time')}</option>
          <option value="today">{tr('Today')}</option>
          <option value="week">{tr('Last 7 Days')}</option>
          <option value="month">{tr('Last 30 Days')}</option>
          <option value="custom">{tr('Custom Range')}</option>
        </select>
      </div>
    </div>
  );
}

function AdminQuotesTable({ quotesLoading, quotesError, quotes, handleHide }: Record<'quotesError' | 'quotes' | 'handleHide', any> & { quotesLoading: boolean }) {
  return (
    <tbody className="divide-y divide-slate-200">
      {quotesLoading ? (
        <tr>
          <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
            {tr('Loading quotes...')}
          </td>
        </tr>
      ) : quotesError ? (
        <tr>
          <td colSpan={6} className="px-6 py-8 text-center text-red-500">{tr('Error loading quotes: {message}', { message: quotesError.message })}</td>
        </tr>
      ) : quotes.length === 0 ? (
        <tr>
          <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
            {tr('No quotes found')}
          </td>
        </tr>
      ) : (
        quotes.map((quote: any) => (
        <tr key={quote._id} className="hover:bg-slate-50">
          <td className="px-6 py-4"><span className="text-sm font-mono text-slate-600">{quote._id.slice(-8)}</span></td>
          <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{quote.quoteProviderOrgData?.organizationName}</span><p className="max-w-xs truncate text-xs text-slate-500" title={quote.quoteMessage}>{quote.quoteMessage}</p></td>
          <td className="px-6 py-4"><span className="text-sm font-bold text-slate-900">{currency()}{(quote.quoteAmount || 0).toLocaleString()}</span></td>
          <td className="px-6 py-4">
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                quote.quoteStatus === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
                quote.quoteStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                'bg-amber-100 text-amber-700'
              }`}>{codeLabel('quote', quote.quoteStatus)}</span>
              <HiddenBadge show={quote.isHidden} />
              <DemoBadge show={quote.isDemo} />
            </div>
          </td>
          <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(quote.createdAt)}</span></td>
          <td className="px-6 py-4">
            <div className="flex gap-2">
              <button onClick={() => handleHide(quote._id, !quote.isHidden)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title={quote.isHidden ? tr('Unhide') : tr('Hide')}>
                <span translate="no" className="notranslate material-symbols-outlined text-lg">{quote.isHidden ? 'visibility_off' : 'hide_source'}</span>
              </button>
            </div>
          </td>
        </tr>
        ))
      )}
    </tbody>
  );
}

function AdminQuoteProviderCell({ quotesLoading, quotesError, quotes, handleHide }: Record<'quotesError' | 'quotes' | 'handleHide', any> & { quotesLoading: boolean }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('ID')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Provider Org')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Amount')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Actions')}</th>
            </tr>
          </thead>
          <AdminQuotesTable quotesLoading={quotesLoading} quotesError={quotesError} quotes={quotes} handleHide={handleHide} />
        </table>
      </div>
    </div>
  );
}

type AdminQuotesBodyProps = Record<'statusFilter' | 'setStatusFilter', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>>; startDate: string; setStartDate: React.Dispatch<React.SetStateAction<string>>; endDate: string; setEndDate: React.Dispatch<React.SetStateAction<string>> };

function AdminQuotesBody({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, startDate, setStartDate, endDate, setEndDate }: AdminQuotesBodyProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
      <div className="space-y-4">
        <AdminQuoteFilters searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} />
        {dateRangeFilter === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Start Date')}</label>
              <input
                type="date"
                aria-label={tr('Start Date')}
                min={filterDateBounds().min}
                max={filterDateBounds().max}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {filterDateError(startDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(startDate)}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('End Date')}</label>
              <input
                type="date"
                aria-label={tr('End Date')}
                min={filterDateBounds().min}
                max={filterDateBounds().max}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {filterDateError(endDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(endDate)}</p>}
            </div>
          </div>
        )}
        <div className="pt-2 border-t border-slate-200">
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setDateRangeFilter('all');
              setStartDate('');
              setEndDate('');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
          >
            {tr('Reset All Filters')}
          </button>
        </div>
      </div>
    </div>
  );
}

type UseAdminQuotesArgs = Record<'statusFilter' | 'router' | 'currentUser', any>
  & { mounted: boolean; page: number; limit: number; searchTerm: string; dateRangeFilter: string; startDate: string; endDate: string; setMounted: React.Dispatch<React.SetStateAction<boolean>> };

function useAdminQuotes({ mounted, page, limit, statusFilter, searchTerm, dateRangeFilter, startDate, endDate, router, currentUser, setMounted }: UseAdminQuotesArgs) {
  const { data: quotesData, loading: quotesLoading, error: quotesError, refetch: refetchQuotes } = useQuery(GET_ALL_QUOTES, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(statusFilter !== 'all' && { quoteStatus: statusFilter }),
          ...(searchTerm && { text: searchTerm }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(startDate) && { createdAtFrom: filterDateToIso(startDate) }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(endDate, true) && { createdAtTo: filterDateToIso(endDate, true) }),
          ...(dateRangeFilter === 'today' && {
            createdAtFrom: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
            createdAtTo: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
          }),
          ...(dateRangeFilter === 'week' && {
            createdAtFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          }),
          ...(dateRangeFilter === 'month' && {
            createdAtFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });


  useAdminPageGuard(router, currentUser, setMounted);

  const quotes = quotesData?.getAllQuotes?.list || [];
  const totalQuotes = quotesData?.getAllQuotes?.metaCounter?.[0]?.total || 0;

  const [setHidden] = useMutation(SET_CONTENT_HIDDEN);
  const handleHide = async (id: string, hidden: boolean) => {
    if (hidden && !confirm(tr('Hide this from other users? Nothing is deleted.'))) return;
    try {
      await setHidden({ variables: { type: HideableContent.QUOTE, id, hidden } });
      await refetchQuotes();
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message }));
    }
  };

  return { quotesLoading, quotesError, quotes, handleHide, totalQuotes };
}

export default function AdminQuotesPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const { quotesLoading, quotesError, quotes, handleHide, totalQuotes } = useAdminQuotes({ mounted, page, limit, statusFilter, searchTerm, dateRangeFilter, startDate, endDate, router, currentUser, setMounted });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="hidden w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white md:block"></div>
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b"></div>
          <main className="flex-1 overflow-y-auto"></main>
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const role = getTokenRole();
  if (role && !isAdminPortalRole(role)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Quotes Management')} subtitle={tr('Monitor and manage all quotes')} />

        {/* ── Scrollable Body ── */}
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
            <AdminQuotesBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} />

            <AdminQuoteProviderCell quotesLoading={quotesLoading} quotesError={quotesError} quotes={quotes} handleHide={handleHide} />

            {/* Pagination */}
            <AdminQuotesPagination totalQuotes={totalQuotes} limit={limit} page={page} setPage={setPage} />
          </div>
        </main>
      </div>
    </div>
  );
}
