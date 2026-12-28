/** The job list and its filters on the Find Jobs page. */
import React from 'react';
import Link from 'next/link';
import { tr, plural, msg } from '../../i18n';
import { useOpenRequests } from './useOpenRequests';
import { useJobBoardState } from './useJobBoardState';
import { JobsPagination } from './JobsPagination';
import { JobCard } from './JobCard';
import { JobFilters } from './JobFilters';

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

export function FindJobsContent({ searchQuery, setSearchQuery, setCurrentPage, selectedCategory, setSelectedCategory, setSelectedSubcategory, categories, CATEGORY_MAP, selectedSubcategory, availableSubcategories, SUBCATEGORY_LABELS, filteredJobs, sortBy, setSortBy, loading, error, refetch, currentPage, cardsPerPage, getUrgencyLabel, setQuotesTarget, setIsQuotesViewOpen, setQuoteTarget, setIsQuoteOpen, router }: FindJobsContentProps) {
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
            {tr('Found')}{' '}<span className="text-indigo-600 dark:text-indigo-400 font-bold">{filteredJobs.length}</span>{' '}{plural(filteredJobs.length, msg('count|job'), msg('count|jobs'))}</p>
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
