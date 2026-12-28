/** Provider finds open requests and sends, edits or withdraws quotes. */
import React from 'react';
import { useRouter } from 'next/router';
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
import { FindJobsContent } from '@/libs/components/provider-jobs/FindJobsContent';

function useJobBoardData(props: ReturnType<typeof useJobBoardState> & { router: any; currentUser: any }) {
  const { sortBy, mounted, selectedCategory, setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage, setQuoteValidUntil, router, quotesTarget, quoteTarget, isQuotesViewOpen, isQuoteOpen, setMounted, currentUser, searchQuery, selectedSubcategory, setQuotesTarget, setIsQuotesViewOpen, cardsPerPage, currentPage, setCurrentPage } = props;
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

  return { categories, CATEGORY_MAP, availableSubcategories, SUBCATEGORY_LABELS, filteredJobs, loading, error, refetch, getUrgencyLabel, creatingQuote, updatingQuote, providerOrgId, quotesData, updateQuote, createQuote, quotesLoading, deleteQuote, deletingQuote };
}

export default function ProviderJobsPage() {
  // ========== HOOKS & STATE ==========
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const board = useJobBoardState();
  const {
    sortBy, mounted, selectedCategory, setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage,
    setQuoteValidUntil, quotesTarget, quoteTarget, isQuotesViewOpen, isQuoteOpen, setMounted, setQuotesTarget,
    setIsQuotesViewOpen, cardsPerPage, currentPage, setCurrentPage, searchQuery, selectedSubcategory, setSearchQuery,
    setSelectedCategory, setSelectedSubcategory, setSortBy, setEditingQuote, editingQuote, quoteAmount, quoteMessage,
    quoteValidUntil,
  } = board;

  const { categories, CATEGORY_MAP, availableSubcategories, SUBCATEGORY_LABELS, filteredJobs, loading, error, refetch, getUrgencyLabel, creatingQuote, updatingQuote, providerOrgId, quotesData, updateQuote, createQuote, quotesLoading, deleteQuote, deletingQuote } = useJobBoardData({ ...board, router, currentUser });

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
          isQuoteOpen={isQuoteOpen} setIsQuoteOpen={setIsQuoteOpen} setQuoteTarget={setQuoteTarget}
          setQuoteAmount={setQuoteAmount} setQuoteMessage={setQuoteMessage} setQuoteValidUntil={setQuoteValidUntil}
          setEditingQuote={setEditingQuote} quoteTarget={quoteTarget} creatingQuote={creatingQuote}
          updatingQuote={updatingQuote} providerOrgId={providerOrgId} editingQuote={editingQuote}
          quotesData={quotesData} currentUser={currentUser} quoteAmount={quoteAmount} quoteMessage={quoteMessage}
          quoteValidUntil={quoteValidUntil} updateQuote={updateQuote} createQuote={createQuote}
        />
        {/* View Quotes Modal */}
        <ViewQuotesModalContainer
          isQuotesViewOpen={isQuotesViewOpen} setIsQuotesViewOpen={setIsQuotesViewOpen}
          setQuotesTarget={setQuotesTarget} quotesTarget={quotesTarget} quotesData={quotesData}
          quotesLoading={quotesLoading} providerOrgId={providerOrgId} currentUser={currentUser}
          setEditingQuote={setEditingQuote} setQuoteTarget={setQuoteTarget} setQuoteAmount={setQuoteAmount}
          setQuoteMessage={setQuoteMessage} setQuoteValidUntil={setQuoteValidUntil} setIsQuoteOpen={setIsQuoteOpen}
          deleteQuote={deleteQuote} deletingQuote={deletingQuote}
        />
      </div>
    </div>
  );
}

