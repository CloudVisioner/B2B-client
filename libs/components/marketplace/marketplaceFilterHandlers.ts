import { CategoryId } from '../../types/index';
import { BUDGET_MAX } from './providerDisplay';
import { msg } from '../../i18n';
import { useMarketplaceUrlSync } from './useMarketplaceUrlSync';

type MarketplaceFilterHandlersProps =
  Record<
    'setActiveSubCats' | 'setCurrentPage' | 'setSelectedCatId' | 'setSortBy' | 'setIsSortOpen'
    | 'setSelectedLocation' | 'setMaxBudget' | 'setSearchQuery' | 'setSearchInput' | 'resultsRef',
    any>
  & {
    activeSubCats: string[]; selectedLocation: string; maxBudget: number; searchInput: string; searchQuery: string;
    currentPage: number; filtersOpen: boolean;
  };

export function marketplaceFilterHandlers({ setActiveSubCats, setCurrentPage, setSelectedCatId, setSortBy, setIsSortOpen, setSelectedLocation, setMaxBudget, activeSubCats, selectedLocation, maxBudget, setSearchQuery, setSearchInput, searchInput, searchQuery, resultsRef, currentPage, filtersOpen }: MarketplaceFilterHandlersProps) {
  // ========== HANDLERS ==========
  const toggleSubCat = (id: string) => {
    setActiveSubCats(prev => {
      const newSubCats = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      setCurrentPage(1); // Reset to page 1 when filter changes
      return newSubCats;
    });
  };

  const handleCategoryChange = (categoryId: CategoryId) => {
    setSelectedCatId(categoryId);
    setActiveSubCats([]); // Reset subcategories when category changes
    setCurrentPage(1);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setIsSortOpen(false);
    setCurrentPage(1);
  };

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    setCurrentPage(1);
  };

  const handleBudgetChange = (budget: number) => {
    setMaxBudget(budget);
    setCurrentPage(1);
  };

  const activeFilterCount =
    activeSubCats.length +
    (selectedLocation !== 'All Countries' ? 1 : 0) +
    (maxBudget < BUDGET_MAX ? 1 : 0);

  const resetAllFilters = () => {
    setActiveSubCats([]);
    setSelectedLocation(msg('All Countries'));
    setMaxBudget(BUDGET_MAX);
    setSearchQuery('');
    setSearchInput('');
    setCurrentPage(1);
  };

  useMarketplaceUrlSync({ searchInput, searchQuery, setSearchQuery, setCurrentPage, resultsRef, currentPage, filtersOpen });

  return {
    handleCategoryChange, handleLocationChange, toggleSubCat, handleBudgetChange, activeFilterCount, handleSortChange,
    resetAllFilters,
  };
}
