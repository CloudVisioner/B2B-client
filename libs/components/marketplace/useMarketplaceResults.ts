import { useEffect, useMemo } from 'react';
import { msg } from '../../i18n';
import { BUDGET_MAX } from './providerDisplay';
import { mapBackendProviderToList } from '../../utils/providerMapper';
import { ProviderSortInput } from '../../graphql/schema.generated';
import { CategoryId } from '../../types/index';
import { MarketplaceFilters } from './types';

type UseMarketplaceResultsProps =
  Record<
    'error' | 'setSelectedCatId' | 'isInitialMount' | 'setSortBy' | 'setMaxBudget' | 'setActiveSubCats'
    | 'setSelectedLocation' | 'setCurrentPage' | 'setSearchQuery' | 'lastFiltersRef' | 'data' | 'itemsPerPage',
    any>
  & {
    queryVariables: { input: ProviderSortInput; } | null; initialCategory: CategoryId;
    initialFilters: MarketplaceFilters; selectedCatId: CategoryId; activeSubCats: string[]; selectedLocation: string;
    maxBudget: number; sortBy: string; currentPage: number; searchQuery: string;
    onFilterChange: ((filters: { category?: CategoryId | undefined; } & MarketplaceFilters) => void) | undefined;
    loading: boolean;
  };

type UseFilterChangeNotifierArgs = Pick<UseMarketplaceResultsProps, 'isInitialMount' | 'lastFiltersRef' | 'selectedCatId' | 'activeSubCats' | 'selectedLocation' | 'maxBudget' | 'sortBy' | 'currentPage' | 'searchQuery' | 'onFilterChange'>;

function useFilterChangeNotifier({ isInitialMount, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, onFilterChange }: UseFilterChangeNotifierArgs) {
  useEffect(() => {
    if (isInitialMount.current) {
      lastFiltersRef.current = JSON.stringify({
        category: selectedCatId,
        subcategory: activeSubCats,
        location: selectedLocation,
        budget: maxBudget,
        sort: sortBy,
        page: currentPage,
        search: searchQuery,
      });
      return;
    }

    if (!onFilterChange) return;

    const currentFiltersString = JSON.stringify({
      category: selectedCatId,
      subcategory: activeSubCats,
      location: selectedLocation,
      budget: maxBudget,
      sort: sortBy,
      page: currentPage,
      search: searchQuery,
    });

    if (currentFiltersString !== lastFiltersRef.current) {
      lastFiltersRef.current = currentFiltersString;

      const timeoutId = setTimeout(() => {
        onFilterChange({
          category: selectedCatId,
          subcategory: activeSubCats.length > 0 ? activeSubCats : undefined,
          location: selectedLocation !== 'All Countries' ? selectedLocation : undefined,
          budget: maxBudget < BUDGET_MAX ? maxBudget : undefined,
          sort: sortBy !== 'Newest' ? sortBy : undefined,
          page: currentPage > 1 ? currentPage : undefined,
          search: searchQuery || undefined,
        });
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, onFilterChange]);
}

export function useMarketplaceResults({ error, queryVariables, setSelectedCatId, initialCategory, isInitialMount, setSortBy, initialFilters, setMaxBudget, setActiveSubCats, setSelectedLocation, setCurrentPage, setSearchQuery, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, onFilterChange, data, itemsPerPage, loading }: UseMarketplaceResultsProps) {
  // ========== LIFECYCLES ==========
  useEffect(() => {
    if (error) {
      console.error('Marketplace query error:', {
        message: error.message,
        graphQLErrors: error.graphQLErrors,
        networkError: error.networkError,
        variables: queryVariables
      });
    }
  }, [error, queryVariables]);

  useEffect(() => {
    setSelectedCatId(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (isInitialMount.current) {
      setSortBy(initialFilters.sort || msg('Newest'));
      setMaxBudget(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
      setActiveSubCats(initialFilters.subcategory || []);
      setSelectedLocation(initialFilters.location || msg('All Countries'));
      setCurrentPage(initialFilters.page || 1);
      setSearchQuery(initialFilters.search || '');
      isInitialMount.current = false;
    }
  }, []);

  useFilterChangeNotifier({ isInitialMount, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, onFilterChange });

  // ========== COMPUTED VALUES ==========
  const providers = useMemo(() => {
    if (!data) return [];
    const list = data?.getProvidersSorted?.list || [];
    // The backend already applied category, subcategory, country, budget, search, sort and the page
    return list.map(mapBackendProviderToList).filter((provider) => provider.id && provider.name);
  }, [data]);

  // Total number of matches on the server (not just this page)
  const totalCount: number = data?.getProvidersSorted?.metaCounter?.[0]?.total ?? data?.getProvidersSorted?.metaCounter?.total ?? 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const paginatedProviders = providers;

  // If the filters shrink the result and the current page no longer exists, go to the last page
  useEffect(() => {
    if (!loading && totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [loading, totalPages, currentPage]);

  return { totalCount, providers, paginatedProviders, totalPages };
}
