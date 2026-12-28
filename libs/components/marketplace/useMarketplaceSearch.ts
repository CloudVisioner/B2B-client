import { useState, useRef, useMemo } from 'react';
import { CategoryId } from '../../types/index';
import { msg } from '../../i18n';
import { BUDGET_MAX } from './providerDisplay';
import { CATEGORIES } from './marketplaceCategories';
import { mapSortOption, mapCategoryToBackend, mapSubCategoryToBackend } from '../../utils/providerMapper';
import { Category, SubCategory, ProviderSortInput } from '../../graphql/schema.generated';
import { useQuery } from '@apollo/client';
import { GET_PROVIDERS_SORTED } from '../../../apollo/user/query';
import { MarketplaceFilters } from './types';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

type UseProviderQueryVariablesArgs = { currentPage: number; itemsPerPage: 9; backendSortBy: string; activeSubCats: string[]; selectedLocation: string; maxBudget: number; searchQuery: string; backendCategoryId: any };

function useProviderQueryVariables({ backendCategoryId, currentPage, itemsPerPage, backendSortBy, activeSubCats, selectedLocation, maxBudget, searchQuery }: UseProviderQueryVariablesArgs) {
  const queryVariables = useMemo(() => {
    // Validate categoryId - must be a valid backend category
    if (!backendCategoryId) {
      console.warn('Invalid categoryId:', backendCategoryId);
      return null;
    }

    const input: ProviderSortInput = {
      categoryId: backendCategoryId,
      // The backend filters and paginates, so count and pages are always correct
      page: currentPage,
      limit: itemsPerPage,
      sortBy: ['createdAt', 'organizationHourlyRate', 'orgAverageRating'].includes(backendSortBy)
        ? backendSortBy
        : 'createdAt',
    };

    if (activeSubCats.length > 0) {
      input.subCategories = activeSubCats.map(mapSubCategoryToBackend).filter((code): code is SubCategory => !!code);
    }
    if (selectedLocation && selectedLocation !== 'All Countries') {
      input.location = selectedLocation;
    }
    if (maxBudget < BUDGET_MAX) {
      input.maxBudget = maxBudget;
    }
    if (searchQuery.trim()) {
      input.searchQuery = searchQuery.trim();
    }

    return { input };
  }, [backendCategoryId, selectedLocation, backendSortBy, currentPage, itemsPerPage, activeSubCats, maxBudget, searchQuery]);

  return { queryVariables };
}

export function useMarketplaceSearch({ initialCategory, initialFilters }: { initialCategory: CategoryId; initialFilters: MarketplaceFilters }) {
  // ========== HOOKS & STATE ==========
  const [selectedCatId, setSelectedCatId] = useState<CategoryId>(initialCategory);
  const [sortBy, setSortBy] = useState(initialFilters.sort || msg('Newest'));
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [maxBudget, setMaxBudget] = useState(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
  const [activeSubCats, setActiveSubCats] = useState<string[]>(initialFilters.subcategory || []);
  const [selectedLocation, setSelectedLocation] = useState(initialFilters.location || msg('All Countries'));
  const [currentPage, setCurrentPage] = useState(initialFilters.page || 1);
  const [searchQuery, setSearchQuery] = useState(initialFilters.search || '');
  const [filtersOpen, setFiltersOpen] = useState(false); // bottom sheet on phones
  const resultsRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState(initialFilters.search || '');
  const itemsPerPage = 9;
  /** Backend fetch size: subcategory + budget are applied client-side, so we must load enough rows first. */

  const isInitialMount = useRef(true);
  const lastFiltersRef = useRef<string>('');

  const currentCategory = CATEGORIES.find(c => c.id === selectedCatId)!;

  const backendCategoryId = mapCategoryToBackend(selectedCatId);
  const backendSortBy = mapSortOption(sortBy);

  const { queryVariables } = useProviderQueryVariables({ backendCategoryId, currentPage, itemsPerPage, backendSortBy, activeSubCats, selectedLocation, maxBudget, searchQuery });

  // ========== APOLLO REQUESTS ==========
  const shouldSkip = !backendCategoryId || !queryVariables;

  const { data: freshData, previousData, loading, error, refetch } = useQuery(
    GET_PROVIDERS_SORTED,
    {
      variables: queryVariables || { 
        input: { 
          categoryId: Category.IT_AND_SOFTWARE,
          page: 1,
          limit: 100, // Fetch more for client-side filtering
          sortBy: 'createdAt'
        } 
      },
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
      skip: shouldSkip, // Skip query if category is not set or invalid
      errorPolicy: 'all' // Continue even if there are errors
    }
  );

  const data = freshData ?? previousData;

  return {
    error, queryVariables, setSelectedCatId, isInitialMount, setSortBy, setMaxBudget, setActiveSubCats,
    setSelectedLocation, setCurrentPage, setSearchQuery, lastFiltersRef, selectedCatId, activeSubCats, selectedLocation,
    maxBudget, sortBy, currentPage, searchQuery, data, itemsPerPage, loading, setIsSortOpen, setSearchInput,
    searchInput, resultsRef, filtersOpen, currentCategory, setFiltersOpen, isSortOpen, refetch, getImageUrl,
  };
}
