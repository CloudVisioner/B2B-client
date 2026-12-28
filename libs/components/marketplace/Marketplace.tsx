import React from 'react';
import Link from 'next/link';
import { Search, ChevronDown, ArrowRight, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { COUNTRIES } from './providerDisplay';
import { tr, msg } from '../../i18n';
import AiLink from '../common/AiLink';

import { MarketplaceProps } from './types';
import { marketplaceFilterHandlers } from './marketplaceFilterHandlers';
import { useMarketplaceResults } from './useMarketplaceResults';
import { useMarketplaceSearch } from './useMarketplaceSearch';
import { ProviderGrid } from './ProviderGrid';
import { MarketplaceFiltersPanel } from './MarketplaceFiltersPanel';

export { COUNTRIES };

type MarketplaceResultsProps = Pick<ReturnType<typeof useMarketplaceSearch>, 'resultsRef' | 'loading' | 'data' | 'setIsSortOpen' | 'isSortOpen' | 'sortBy'>
  & Pick<ReturnType<typeof useMarketplaceResults>, 'totalCount'>
  & Pick<ReturnType<typeof marketplaceFilterHandlers>, 'handleSortChange'>;

function MarketplaceResults({ resultsRef, loading, data, totalCount, setIsSortOpen, isSortOpen, sortBy, handleSortChange }: MarketplaceResultsProps) {
  return (
    <div ref={resultsRef} className="scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
        {loading && !data ? (
          <span>{tr('Loading providers...')}</span>
        ) : (
          <>
            <span className="text-slate-900 dark:text-white font-bold">{totalCount === 1 ? tr('{n} provider found', { n: totalCount }) : tr('{n} providers found', { n: totalCount })}</span></>
        )}
      </p>

      <div className="relative">
        <div className="flex items-center gap-2 text-base">
          <span className="text-slate-400 dark:text-slate-500 font-medium">{tr('Sort by')}</span>
          <button
            onClick={() => setIsSortOpen(!isSortOpen)}
            className="flex items-center gap-1.5 font-bold text-indigo-600 focus:outline-none"
          >
            {tr(sortBy)}
            <ChevronDown className={`w-5 h-5 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {isSortOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl dark:shadow-2xl z-20 py-1">
            {[msg('Newest'), msg('Cheapest'), msg('Highest Rated')].map((opt) => (
              <button
                key={opt}
                onClick={() => handleSortChange(opt)}
                className={`w-full text-left px-4 py-2.5 text-base transition-colors ${sortBy === opt ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
              >
                {tr(opt)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type MarketplaceFiltersBottomSheetPhonesProps = Pick<ReturnType<typeof useMarketplaceSearch>, 'filtersOpen' | 'setFiltersOpen'>
  & Pick<ReturnType<typeof marketplaceFilterHandlers>, 'resetAllFilters'>
  & Pick<ReturnType<typeof useMarketplaceResults>, 'totalCount'>
  & { filtersPanel: any };

function MarketplaceFiltersBottomSheetPhones({ filtersOpen, setFiltersOpen, filtersPanel, resetAllFilters, totalCount }: MarketplaceFiltersBottomSheetPhonesProps) {
  return (
    filtersOpen && (
      <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={tr('Filters')}>
        <button
          type="button"
          aria-label={tr('Close filters')}
          onClick={() => setFiltersOpen(false)}
          className="absolute inset-0 bg-black/50"
        />
        <div className="absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col rounded-t-3xl bg-slate-50 dark:bg-slate-900 shadow-2xl">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Filters')}</h3>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label={tr('Close')}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="overflow-y-auto px-5 pb-4">{filtersPanel}</div>
          <div className="flex gap-3 border-t border-slate-200 dark:border-slate-700 px-5 py-4">
            <button
              type="button"
              onClick={resetAllFilters}
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              {tr('Reset')}
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="flex-[2] rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >{tr('Show {totalCount} {value}', { totalCount: totalCount, value: totalCount === 1 ? tr('result') : tr('results') })}</button>
          </div>
        </div>
      </div>
    )
  );
}

type MarketplaceToolbarProps = Pick<ReturnType<typeof useMarketplaceSearch>, 'searchInput' | 'setSearchInput' | 'setFiltersOpen' | 'resultsRef' | 'loading' | 'data' | 'setIsSortOpen' | 'isSortOpen' | 'sortBy' | 'error' | 'refetch' | 'setSelectedCatId' | 'setSortBy' | 'getImageUrl' | 'setCurrentPage' | 'currentPage'>
  & Pick<ReturnType<typeof marketplaceFilterHandlers>, 'activeFilterCount' | 'handleSortChange' | 'resetAllFilters'>
  & Pick<ReturnType<typeof useMarketplaceResults>, 'totalCount' | 'providers' | 'paginatedProviders' | 'totalPages'>
  & { onSelectProvider: (id: string) => void; filtersPanel: any };

function MarketplaceToolbar({ filtersPanel, searchInput, setSearchInput, setFiltersOpen, activeFilterCount, resultsRef, loading, data, totalCount, setIsSortOpen, isSortOpen, sortBy, handleSortChange, providers, error, refetch, setSelectedCatId, setSortBy, resetAllFilters, paginatedProviders, onSelectProvider, getImageUrl, totalPages, setCurrentPage, currentPage }: MarketplaceToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:block w-64 shrink-0">{filtersPanel}</aside>

      <div className="flex-1 min-w-0">
        {/* Search */}
        <div className="mb-6 space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={tr('Search providers by name or skill')}
                aria-label={tr('Search providers')}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              <SlidersHorizontal className="w-4 h-4" />{tr('Filters{value}', { value: activeFilterCount > 0 ? ` (${activeFilterCount})` : '' })}</button>
          </div>
        </div>

        <MarketplaceResults resultsRef={resultsRef} loading={loading} data={data} totalCount={totalCount} setIsSortOpen={setIsSortOpen} isSortOpen={isSortOpen} sortBy={sortBy} handleSortChange={handleSortChange} />

        <ProviderGrid
          loading={loading}
          providers={providers}
          error={error}
          refetch={refetch}
          setSelectedCatId={setSelectedCatId}
          setSortBy={setSortBy}
          resetAllFilters={resetAllFilters}
          paginatedProviders={paginatedProviders}
          onSelectProvider={onSelectProvider}
          getImageUrl={getImageUrl}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
        />
      </div>
    </div>
  );
}


function MarketplaceIntro({ currentCategory }: { currentCategory: any }) {
  return (
    <>
      <div role="navigation" aria-label={tr('Breadcrumb')} className="flex items-center gap-2 text-sm font-medium text-slate-400 dark:text-slate-500 mb-6">
        <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr('Home')}</Link>
        <span>/</span>
        <Link href="/marketplace" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr('Marketplace')}</Link>
        <span>/</span>
        <span className="text-slate-600 dark:text-slate-300">{tr(currentCategory.name)}</span>
      </div>

      <div className="mb-8">
        <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{tr(currentCategory.name)}</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
          {tr(currentCategory.description)}
        </p>
      </div>

      {/* Slim AI banner (our gradient) */}
      <div className="mb-10 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-indigo-500/20">
        <p className="flex items-center gap-2.5 text-white font-semibold text-base">
          <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
          {tr('Not sure who to pick? Describe your job and we\'ll match you.')}
        </p>
        <AiLink
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffffff] px-5 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
        >
          {tr('Try AI match')}
          <ArrowRight className="w-4 h-4" />
        </AiLink>
      </div>
    </>
  );
}

const Marketplace: React.FC<MarketplaceProps> = ({ initialCategory, initialFilters = {}, onSelectProvider, onFilterChange }) => {
  const {
    error, queryVariables, setSelectedCatId, isInitialMount, setSortBy, setMaxBudget, setActiveSubCats,
    setSelectedLocation, setCurrentPage, setSearchQuery, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation,
    maxBudget, sortBy, currentPage, searchQuery, data, itemsPerPage, loading, setIsSortOpen, setSearchInput,
    searchInput, resultsRef, filtersOpen, currentCategory, setFiltersOpen, isSortOpen, refetch, getImageUrl,
  } = useMarketplaceSearch({ initialCategory, initialFilters });

  const { totalCount, providers, paginatedProviders, totalPages } = useMarketplaceResults({ error, queryVariables, setSelectedCatId, initialCategory, isInitialMount, setSortBy, initialFilters, setMaxBudget, setActiveSubCats, setSelectedLocation, setCurrentPage, setSearchQuery, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, onFilterChange, data, itemsPerPage, loading });

  const {
    handleCategoryChange, handleLocationChange, toggleSubCat, handleBudgetChange, activeFilterCount, handleSortChange,
    resetAllFilters,
  } = marketplaceFilterHandlers({ setActiveSubCats, setCurrentPage, setSelectedCatId, setSortBy, setIsSortOpen, setSelectedLocation, setMaxBudget, activeSubCats, selectedLocation, maxBudget, setSearchQuery, setSearchInput, searchInput, searchQuery, resultsRef, currentPage, filtersOpen });

  // ========== RENDER ==========
  const labelCls = 'text-sm font-bold text-slate-500 dark:text-slate-400';

  // Same filters are shown in the sidebar (desktop) and in the bottom sheet (phones)
  const filtersPanel = (
    <MarketplaceFiltersPanel
      labelCls={labelCls}
      handleCategoryChange={handleCategoryChange}
      selectedCatId={selectedCatId}
      selectedLocation={selectedLocation}
      handleLocationChange={handleLocationChange}
      currentCategory={currentCategory}
      activeSubCats={activeSubCats}
      toggleSubCat={toggleSubCat}
      handleBudgetChange={handleBudgetChange}
      maxBudget={maxBudget}
    />
  );

  return (
    <div className="bg-slate-50 dark:bg-slate-800 min-h-screen py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4">
        <MarketplaceIntro currentCategory={currentCategory} />

        <MarketplaceToolbar filtersPanel={filtersPanel} searchInput={searchInput} setSearchInput={setSearchInput} setFiltersOpen={setFiltersOpen} activeFilterCount={activeFilterCount} resultsRef={resultsRef} loading={loading} data={data} totalCount={totalCount} setIsSortOpen={setIsSortOpen} isSortOpen={isSortOpen} sortBy={sortBy} handleSortChange={handleSortChange} providers={providers} error={error} refetch={refetch} setSelectedCatId={setSelectedCatId} setSortBy={setSortBy} resetAllFilters={resetAllFilters} paginatedProviders={paginatedProviders} onSelectProvider={onSelectProvider} getImageUrl={getImageUrl} totalPages={totalPages} setCurrentPage={setCurrentPage} currentPage={currentPage} />
      </div>

      {/* Filters bottom sheet (phones) */}
      <MarketplaceFiltersBottomSheetPhones filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen} filtersPanel={filtersPanel} resetAllFilters={resetAllFilters} totalCount={totalCount} />
    </div>
  );
};

export default Marketplace;
