import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn } from '../../libs/auth';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../../libs/components/dashboard/ProviderHeader';
import { GET_PROVIDER_ORGANIZATION, GET_QUOTES_BY_ORGANIZATION } from '../../apollo/user/query';
import { getHeaders } from '../../apollo/utils';
import { openChat } from '../../libs/utils/openChat';
import { HiddenBadge } from '../../libs/components/admin/Badges';
import { tr, dateLocale, currency } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';
import { categoryLabel, subCategoryLabel } from '../../libs/utils/categories';

function QuoteStatusSummary({ quote, router }: Record<'quote' | 'router', any>) {
  return (
    <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div>
          <span className="font-medium">{tr('Submitted:')}</span>{' '}{tr('{value} at {value2}', { value: new Date(quote.createdAt).toLocaleDateString(dateLocale()), value2: new Date(quote.createdAt).toLocaleTimeString(dateLocale()) })}</div>
        {quote.quoteValidUntil && (
          <div>
            <span className="font-medium">{tr('Valid Until:')}</span>{' '}
            {new Date(quote.quoteValidUntil).toLocaleDateString(dateLocale())}
          </div>
        )}
        {quote.quoteServiceReqData?.reqBudgetRange && (
          <div>
            <span className="font-medium">{tr('Request Budget:')}</span>{' '}
            {quote.quoteServiceReqData.reqBudgetRange}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => openChat(quote._id)} className="px-3 py-1.5 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
          <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
          {tr('Message buyer')}
        </button>
      <button
        onClick={() => router.push(`/provider/jobs?requestId=${quote.quoteServiceReqData?._id}`)}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-sm">visibility</span>
        {tr('View Request')}
      </button>
      </div>
    </div>
  );
}

function MyQuoteCard({ filteredQuotes, getStatusColor, router }: Record<'filteredQuotes' | 'getStatusColor' | 'router', any>) {
  return (
    <div className="space-y-4">
      {filteredQuotes.map((quote: any) => (
        <div
          key={quote._id}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-lg transition-all overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  {quote.quoteServiceReqData?.reqTitle || tr('Service Request')}
                </h3>
                <div className="flex items-center gap-3 flex-wrap mt-2">
                  {quote.quoteServiceReqData?.reqCategory && (
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-xs font-medium">
                      {tr(categoryLabel(quote.quoteServiceReqData.reqCategory))}
                    </span>
                  )}
                  {quote.quoteServiceReqData?.reqSubCategory && (
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-xs font-medium">
                      {tr(subCategoryLabel(quote.quoteServiceReqData.reqSubCategory))}
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${getStatusColor(quote.quoteStatus)}`}>
                    {codeLabel('quote', quote.quoteStatus)}
                  </span>
                  <HiddenBadge show={quote.isHidden} />
                </div>
              </div>
              <div className="text-right ml-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{tr('Your Quote')}</p>
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {currency()}{quote.quoteAmount?.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                {quote.quoteMessage}
              </p>
            </div>

            <QuoteStatusSummary quote={quote} router={router} />
          </div>
        </div>
      ))}
    </div>
  );
}

type MyQuotesContentProps = Record<'allQuotes' | 'error' | 'filteredQuotes' | 'getStatusColor' | 'router', any>
  & { setStatusFilter: React.Dispatch<React.SetStateAction<"all" | "PENDING" | "ACCEPTED" | "REJECTED">>; statusFilter: "all" | "PENDING" | "ACCEPTED" | "REJECTED"; loading: boolean };

function QuoteFilterTabs({ setStatusFilter, statusFilter, allQuotes }: Pick<MyQuotesContentProps, 'setStatusFilter' | 'statusFilter' | 'allQuotes'>) {
  return (
    <div className="flex items-center gap-2">
      {(['all', 'PENDING', 'ACCEPTED', 'REJECTED'] as const).map((status) => (
        <button
          key={status}
          onClick={() => setStatusFilter(status)}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            statusFilter === status
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {status === 'all' ? tr('All Quotes') : codeLabel('quote', status)}
          {status !== 'all' && (
            <span className="ml-2 px-1.5 py-0.5 bg-white/20 dark:bg-slate-700/50 rounded text-xs">
              {allQuotes.filter((q: any) => q.quoteStatus === status).length}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function MyQuotesContent({ setStatusFilter, statusFilter, allQuotes, loading, error, filteredQuotes, getStatusColor, router }: MyQuotesContentProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <ProviderHeader title={tr('My Quotes')} />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{tr('My Quotes')}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {tr('View and manage all quotes you\'ve submitted to buyers')}
              </p>
            </div>
          </div>

          {/* Filter Tabs */}
          <QuoteFilterTabs setStatusFilter={setStatusFilter} statusFilter={statusFilter} allQuotes={allQuotes} />

          {/* Quotes List */}
          {loading ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-4 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-3xl animate-spin">sync</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{tr('Loading your quotes...')}</p>
            </div>
          ) : error ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 mx-auto mb-4 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-red-400 text-3xl">error</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{tr('Error loading quotes')}</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">{error.message || tr('Please try again later')}</p>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-4 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-3xl">request_quote</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                {statusFilter === 'all' ? tr('No quotes yet') : tr('No {statusFilter} quotes', { statusFilter: statusFilter.toLowerCase() })}
              </p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                {statusFilter === 'all' 
                  ? tr('Start submitting quotes on jobs to see them here') 
                  : tr('Try selecting a different filter')}
              </p>
            </div>
          ) : (
            <MyQuoteCard filteredQuotes={filteredQuotes} getStatusColor={getStatusColor} router={router} />
          )}
        </div>
      </main>
    </div>
  );
}

type UseMyQuotesListArgs = Record<'router' | 'data', any>
  & { setStatusFilter: React.Dispatch<React.SetStateAction<"all" | "PENDING" | "ACCEPTED" | "REJECTED">>; statusFilter: "all" | "PENDING" | "ACCEPTED" | "REJECTED" };

function useMyQuotesList({ router, setStatusFilter, data, statusFilter }: UseMyQuotesListArgs) {
  useEffect(() => {
    const st = router.query.status;
    if (router.isReady && typeof st === 'string' && ['PENDING', 'ACCEPTED', 'REJECTED'].includes(st.toUpperCase())) {
      setStatusFilter(st.toUpperCase() as 'PENDING' | 'ACCEPTED' | 'REJECTED');
    }
  }, [router.isReady, router.query.status]);

  const allQuotes = data?.getQuotesByOrganization || [];
  const filteredQuotes = statusFilter === 'all' 
    ? allQuotes 
    : allQuotes.filter((q: any) => q.quoteStatus === statusFilter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'REJECTED':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'PENDING':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return { allQuotes, filteredQuotes, getStatusColor };
}

export default function ProviderMyQuotesPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'PENDING' | 'ACCEPTED' | 'REJECTED'>('all');

  // Fetch provider organization
  const { data: providerOrgData } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });
  const providerOrgId: string | undefined = providerOrgData?.getProviderOrganization?._id;

  // Fetch quotes by organization
  const { data, loading, error } = useQuery(GET_QUOTES_BY_ORGANIZATION, {
    skip: !isLoggedIn() || !providerOrgId || !mounted,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    variables: { orgId: providerOrgId || '' },
  });

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/login?reason=login');
      return;
    }
    const role = currentUser?.userRole;
    if (role && role !== 'PROVIDER' && role !== 'provider') {
      router.push('/dashboard');
    }
  }, [router, currentUser]);

  // Dashboard cards link here with ?status=PENDING (or ACCEPTED, REJECTED)
  const { allQuotes, filteredQuotes, getStatusColor } = useMyQuotesList({ router, setStatusFilter, data, statusFilter });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      <ProviderSidebar />
      <MyQuotesContent setStatusFilter={setStatusFilter} statusFilter={statusFilter} allQuotes={allQuotes} loading={loading} error={error} filteredQuotes={filteredQuotes} getStatusColor={getStatusColor} router={router} />
    </div>
  );
}
