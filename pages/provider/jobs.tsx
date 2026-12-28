/** Provider finds open requests and sends, edits or withdraws quotes. */
import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn } from '../../libs/auth';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../../libs/components/dashboard/ProviderHeader';
import { tr } from '../../libs/i18n';
import { filterAndSortJobs } from '../../libs/components/provider-jobs/filterAndSortJobs';
import { ServiceRequest } from '../../libs/components/provider-jobs/types';
import { useJobDeepLinks } from '../../libs/components/provider-jobs/useJobDeepLinks';
import { jobCategoryMaps } from '../../libs/components/provider-jobs/jobCategoryMaps';
import { useJobQuotes } from '../../libs/components/provider-jobs/useJobQuotes';
import { useQuoteMutations } from '../../libs/components/provider-jobs/useQuoteMutations';
import { useOpenRequests } from '../../libs/components/provider-jobs/useOpenRequests';
import { useJobBoardState } from '../../libs/components/provider-jobs/useJobBoardState';
import { ViewQuotesModalContainer } from '../../libs/components/provider-jobs/ViewQuotesModalContainer';
import { ProposeQuoteModalContainer } from '../../libs/components/provider-jobs/ProposeQuoteModalContainer';
import { JobsPagination } from '../../libs/components/provider-jobs/JobsPagination';
import { JobCard } from '../../libs/components/provider-jobs/JobCard';
import { JobFilters } from '../../libs/components/provider-jobs/JobFilters';

type OpenJobsListProps = Pick<ReturnType<typeof useJobBoardState>, 'currentPage' | 'cardsPerPage' | 'setQuotesTarget' | 'setIsQuotesViewOpen' | 'setQuoteTarget' | 'setIsQuoteOpen' | 'setCurrentPage'>
  & Record<'filteredJobs' | 'CATEGORY_MAP', any>
  & { getUrgencyLabel: (urgency?: string | undefined) => "NORMAL" | "VERY URGENT" | "URGENT" };

function OpenJobsList({ filteredJobs, currentPage, cardsPerPage, getUrgencyLabel, CATEGORY_MAP, setQuotesTarget, setIsQuotesViewOpen, setQuoteTarget, setIsQuoteOpen, setCurrentPage }: OpenJobsListProps) {
  return (
    <div>
      {filteredJobs.length === 0 ? (
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-[40px] rounded-[40px] border border-gradient-to-br from-white/80 to-white/40 dark:from-slate-800/80 dark:to-slate-800/40 p-12 text-center shadow-xl">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-4 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-3xl">work_off</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{tr('No open jobs found')}</p>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">{tr('Try adjusting your filters or check back later')}</p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(() => {
            const startIndex = (currentPage - 1) * cardsPerPage;
            const endIndex = startIndex + cardsPerPage;
            return filteredJobs.slice(startIndex, endIndex).map((job) => (
              <JobCard
                key={job._id}
                job={job}
                getUrgencyLabel={getUrgencyLabel}
                CATEGORY_MAP={CATEGORY_MAP}
                setQuotesTarget={setQuotesTarget}
                setIsQuotesViewOpen={setIsQuotesViewOpen}
                setQuoteTarget={setQuoteTarget}
                setIsQuoteOpen={setIsQuoteOpen}
              />
            ));
          })()}
        </div>
        
        {/* Pagination */}
        {filteredJobs.length > cardsPerPage && (
          <JobsPagination
            setCurrentPage={setCurrentPage}
            currentPage={currentPage}
            filteredJobs={filteredJobs}
            cardsPerPage={cardsPerPage}
          />
        )}
      </>
      )}
    </div>
  );
}

type OpenJobsResultsProps = Pick<ReturnType<typeof useOpenRequests>, 'loading' | 'error' | 'refetch'>
  & Pick<ReturnType<typeof useJobBoardState>, 'setSelectedCategory' | 'setSelectedSubcategory' | 'setSearchQuery' | 'currentPage' | 'cardsPerPage' | 'setQuotesTarget' | 'setIsQuotesViewOpen' | 'setQuoteTarget' | 'setIsQuoteOpen' | 'setCurrentPage'>
  & Record<'filteredJobs' | 'CATEGORY_MAP', any>
  & { getUrgencyLabel: (urgency?: string | undefined) => "NORMAL" | "VERY URGENT" | "URGENT" };

function OpenJobsResults({ loading, error, setSelectedCategory, setSelectedSubcategory, setSearchQuery, refetch, filteredJobs, currentPage, cardsPerPage, getUrgencyLabel, CATEGORY_MAP, setQuotesTarget, setIsQuotesViewOpen, setQuoteTarget, setIsQuoteOpen, setCurrentPage }: OpenJobsResultsProps) {
  return (
    loading ? (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-4 flex items-center justify-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-3xl animate-spin">sync</span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-medium">{tr('Loading available jobs...')}</p>
      </div>
    ) : error ? (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-4 flex items-center justify-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-3xl">work_off</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{tr('No Jobs Available')}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
          {tr('We couldn\'t find any open job opportunities at the moment.')}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
          {tr('Try adjusting your filters or check back later for new opportunities.')}
        </p>
        <button
          onClick={() => {
            setSelectedCategory('all');
            setSelectedSubcategory('all');
            setSearchQuery('');
            refetch();
          }}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 mx-auto"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-base">refresh</span>
          {tr('Reset Filters')}
        </button>
      </div>
    ) : (
      <OpenJobsList filteredJobs={filteredJobs} currentPage={currentPage} cardsPerPage={cardsPerPage} getUrgencyLabel={getUrgencyLabel} CATEGORY_MAP={CATEGORY_MAP} setQuotesTarget={setQuotesTarget} setIsQuotesViewOpen={setIsQuotesViewOpen} setQuoteTarget={setQuoteTarget} setIsQuoteOpen={setIsQuoteOpen} setCurrentPage={setCurrentPage} />
    )
  );
}

type FindJobsContentProps = Pick<ReturnType<typeof useJobBoardState>, 'searchQuery' | 'setSearchQuery' | 'setCurrentPage' | 'selectedCategory' | 'setSelectedCategory' | 'setSelectedSubcategory' | 'selectedSubcategory' | 'sortBy' | 'setSortBy' | 'currentPage' | 'cardsPerPage' | 'setQuotesTarget' | 'setIsQuotesViewOpen' | 'setQuoteTarget' | 'setIsQuoteOpen'>
  & Pick<ReturnType<typeof useOpenRequests>, 'loading' | 'error' | 'refetch'>
  & Record<'CATEGORY_MAP' | 'SUBCATEGORY_LABELS' | 'filteredJobs' | 'router', any>
  & { categories: string[]; availableSubcategories: string[]; getUrgencyLabel: (urgency?: string | undefined) => "NORMAL" | "VERY URGENT" | "URGENT" };

function FindJobsFooter({ router }: Pick<FindJobsContentProps, 'router'>) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-[var(--border)]">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
      <button
        onClick={() => router.push('/provider/jobs')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">work</span>
        {tr('Find Jobs')}
      </button>
      <button
        onClick={() => router.push('/provider/organizations')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
        {tr('Manage Organizations')}
      </button>
      <Link
        href="/provider/help-support"
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
        {tr('Help & Support')}
      </Link>
    </div>
  );
}

function FindJobsContent({ searchQuery, setSearchQuery, setCurrentPage, selectedCategory, setSelectedCategory, setSelectedSubcategory, categories, CATEGORY_MAP, selectedSubcategory, availableSubcategories, SUBCATEGORY_LABELS, filteredJobs, sortBy, setSortBy, loading, error, refetch, currentPage, cardsPerPage, getUrgencyLabel, setQuotesTarget, setIsQuotesViewOpen, setQuoteTarget, setIsQuoteOpen, router }: FindJobsContentProps) {
  return (
    <main className="flex-1 overflow-y-auto p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{tr('Find Jobs')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {tr('Open requests from businesses that need your skills')}
            </p>
          </div>
        </div>

        <JobFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          setCurrentPage={setCurrentPage}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          setSelectedSubcategory={setSelectedSubcategory}
          categories={categories}
          CATEGORY_MAP={CATEGORY_MAP}
          selectedSubcategory={selectedSubcategory}
          availableSubcategories={availableSubcategories}
          SUBCATEGORY_LABELS={SUBCATEGORY_LABELS}
        />

        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            {tr('Found')}{' '}<span className="text-indigo-600 dark:text-indigo-400 font-bold">{filteredJobs.length}</span>{' '}{tr('job{s}', { s: filteredJobs.length !== 1 ? 's' : '' })}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{tr('Sort:')}</span>
            <select 
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'budget' | 'urgent');
                setCurrentPage(1); // Reset to first page
              }}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="newest">{tr('Newest First')}</option>
              <option value="budget">{tr('Highest Budget')}</option>
              <option value="urgent">{tr('Most Urgent')}</option>
            </select>
          </div>
        </div>

        <OpenJobsResults loading={loading} error={error} setSelectedCategory={setSelectedCategory} setSelectedSubcategory={setSelectedSubcategory} setSearchQuery={setSearchQuery} refetch={refetch} filteredJobs={filteredJobs} currentPage={currentPage} cardsPerPage={cardsPerPage} getUrgencyLabel={getUrgencyLabel} CATEGORY_MAP={CATEGORY_MAP} setQuotesTarget={setQuotesTarget} setIsQuotesViewOpen={setIsQuotesViewOpen} setQuoteTarget={setQuoteTarget} setIsQuoteOpen={setIsQuoteOpen} setCurrentPage={setCurrentPage} />

        <FindJobsFooter router={router} />
        <div className="pb-8">
          <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
        </div>
      </div>
    </main>
  );
}


export default function ProviderJobsPage() {
  // ========== HOOKS & STATE ==========
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const {
    sortBy, mounted, selectedCategory, setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage,
    setQuoteValidUntil, quotesTarget, quoteTarget, isQuotesViewOpen, isQuoteOpen, setMounted, setQuotesTarget,
    setIsQuotesViewOpen, cardsPerPage, currentPage, setCurrentPage, searchQuery, selectedSubcategory, setSearchQuery,
    setSelectedCategory, setSelectedSubcategory, setSortBy, setEditingQuote, editingQuote, quoteAmount, quoteMessage,
    quoteValidUntil,
  } = useJobBoardState();

  const { refetch, data, loading, error, providerOrgId } = useOpenRequests({ sortBy, mounted, selectedCategory });

  const { creatingQuote, updatingQuote, updateQuote, createQuote, deleteQuote, deletingQuote } = useQuoteMutations({ setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage, setQuoteValidUntil, refetch });

  const { quoteIdFromUrl, quoteData, quotesData, quotesLoading } = useJobQuotes({ router, mounted, quotesTarget, quoteTarget, isQuotesViewOpen, isQuoteOpen, setMounted, currentUser });

  const { CATEGORY_NAMES, CATEGORY_MAP, SUBCATEGORY_LABELS } = jobCategoryMaps();

  // Extract service requests from API response
  const serviceRequests: ServiceRequest[] = data?.getServiceRequests?.list || [];

  // Filter out any non-OPEN requests (backend should handle this via search.reqStatus, but double-check for safety)
  const openRequests = serviceRequests.filter(req => req.reqStatus === 'OPEN');

  const { filteredJobs } = filterAndSortJobs({ openRequests, searchQuery, selectedCategory, selectedSubcategory, sortBy });

  useJobDeepLinks({ openRequests, quoteIdFromUrl, quoteData, setQuotesTarget, setIsQuotesViewOpen, router, isQuotesViewOpen, quotesTarget, isQuoteOpen, quoteTarget, filteredJobs, cardsPerPage, currentPage, setCurrentPage });

  // ========== COMPUTED VALUES ==========
  const categories = CATEGORY_NAMES;

  const availableSubcategories = selectedCategory !== 'all' && CATEGORY_MAP[selectedCategory]
    ? ['all', ...CATEGORY_MAP[selectedCategory].subcategories]
    : ['all'];

  const getUrgencyLabel = (urgency?: string) => {
    if (!urgency) return 'NORMAL';
    const urgencyUpper = urgency.toUpperCase();
    if (urgencyUpper.includes('VERY') || urgencyUpper.includes('CRITICAL')) {
      return 'VERY URGENT';
    } else if (urgencyUpper.includes('URGENT')) {
      return 'URGENT';
    }
    return 'NORMAL';
  };

  // ========== CONDITIONAL RENDERING ==========
  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  // ========== RENDER ==========
  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden antialiased">
      <ProviderSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <ProviderHeader title={tr('Find Jobs')} />
        <FindJobsContent searchQuery={searchQuery} setSearchQuery={setSearchQuery} setCurrentPage={setCurrentPage} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} setSelectedSubcategory={setSelectedSubcategory} categories={categories} CATEGORY_MAP={CATEGORY_MAP} selectedSubcategory={selectedSubcategory} availableSubcategories={availableSubcategories} SUBCATEGORY_LABELS={SUBCATEGORY_LABELS} filteredJobs={filteredJobs} sortBy={sortBy} setSortBy={setSortBy} loading={loading} error={error} refetch={refetch} currentPage={currentPage} cardsPerPage={cardsPerPage} getUrgencyLabel={getUrgencyLabel} setQuotesTarget={setQuotesTarget} setIsQuotesViewOpen={setIsQuotesViewOpen} setQuoteTarget={setQuoteTarget} setIsQuoteOpen={setIsQuoteOpen} router={router} />
        {/* Propose Quote Modal Mount */}
        <ProposeQuoteModalContainer
          isQuoteOpen={isQuoteOpen}
          setIsQuoteOpen={setIsQuoteOpen}
          setQuoteTarget={setQuoteTarget}
          setQuoteAmount={setQuoteAmount}
          setQuoteMessage={setQuoteMessage}
          setQuoteValidUntil={setQuoteValidUntil}
          setEditingQuote={setEditingQuote}
          quoteTarget={quoteTarget}
          creatingQuote={creatingQuote}
          updatingQuote={updatingQuote}
          providerOrgId={providerOrgId}
          editingQuote={editingQuote}
          quotesData={quotesData}
          currentUser={currentUser}
          quoteAmount={quoteAmount}
          quoteMessage={quoteMessage}
          quoteValidUntil={quoteValidUntil}
          updateQuote={updateQuote}
          createQuote={createQuote}
        />
        {/* View Quotes Modal */}
        <ViewQuotesModalContainer
          isQuotesViewOpen={isQuotesViewOpen}
          setIsQuotesViewOpen={setIsQuotesViewOpen}
          setQuotesTarget={setQuotesTarget}
          quotesTarget={quotesTarget}
          quotesData={quotesData}
          quotesLoading={quotesLoading}
          providerOrgId={providerOrgId}
          currentUser={currentUser}
          setEditingQuote={setEditingQuote}
          setQuoteTarget={setQuoteTarget}
          setQuoteAmount={setQuoteAmount}
          setQuoteMessage={setQuoteMessage}
          setQuoteValidUntil={setQuoteValidUntil}
          setIsQuoteOpen={setIsQuoteOpen}
          deleteQuote={deleteQuote}
          deletingQuote={deletingQuote}
        />
      </div>
    </div>
  );
}

