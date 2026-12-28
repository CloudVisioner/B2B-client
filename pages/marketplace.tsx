import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Marketplace from '../libs/components/marketplace/Marketplace';
import Footer from '../libs/components/layout/Footer';
import { MarketplaceBanner } from '../libs/components/common/pageBannerPresets';
import { CategoryId } from '../libs/types';
import { BUDGET_MAX } from '../libs/components/marketplace/providerDisplay';
import { msg } from '../libs/i18n';

const MARKETPLACE_SORT_OPTIONS = [msg('Newest'), msg('Cheapest'), msg('Highest Rated')] as const;

/** The same as the content in Marketplace.tsx. */
const BANNER_CONTAINER = 'mx-auto w-full max-w-7xl px-4';

type MarketplacePageProps =
    {
      category?: CategoryId; subcategory?: string[]; location?: string; budget?: number; sort?: string; page?: number;
      search?: string;
    };

type MarketplaceModalsProps = Record<'getInitialCategory' | 'handleFilterChange', any>
  & { subcategory: string | string[] | undefined; location: string | string[] | undefined; budget: string | string[] | undefined; getInitialSort: () => string; page: string | string[] | undefined; search: string | string[] | undefined; handleSelectProvider: (id: string) => void };

function MarketplaceModals({ getInitialCategory, subcategory, location, budget, getInitialSort, page, search, handleSelectProvider, handleFilterChange }: MarketplaceModalsProps) {
  return (
    <main className="main-content">
      <MarketplaceBanner container={BANNER_CONTAINER} />
      <Marketplace 
        initialCategory={getInitialCategory()}
        initialFilters={{
          subcategory: subcategory ? (Array.isArray(subcategory) ? subcategory : [subcategory]) : [],
          location: (location as string) || msg('All Countries'),
          budget: budget ? Math.min(parseInt(budget as string, 10), BUDGET_MAX) : BUDGET_MAX,
          sort: getInitialSort(),
          page: page ? parseInt(page as string, 10) : 1,
          search: (search as string) || '',
        }}
        onSelectProvider={handleSelectProvider}
        onFilterChange={handleFilterChange}
      />
    </main>
  );
}

export default function MarketplacePage() {
  // ========== HOOKS & STATE ==========
  const router = useRouter();
  const { category, subcategory, location, budget, sort, page, search } = router.query;
  const lastQueryRef = useRef<string>('');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // ========== UTILITIES ==========
  const getInitialCategory = (): CategoryId => {
    const categoryParam = category as CategoryId;
    if (categoryParam && ['it-software', 'business', 'marketing-sales', 'design-creative'].includes(categoryParam)) {
      return categoryParam;
    }
    return 'it-software';
  };

  const getInitialSort = (): (typeof MARKETPLACE_SORT_OPTIONS)[number] => {
    const s = typeof sort === 'string' ? sort : Array.isArray(sort) ? sort[0] : '';
    return MARKETPLACE_SORT_OPTIONS.includes(s as (typeof MARKETPLACE_SORT_OPTIONS)[number])
      ? (s as (typeof MARKETPLACE_SORT_OPTIONS)[number])
      : msg('Newest');
  };

  // ========== HANDLERS ==========
  const handleSelectProvider = (id: string) => {
    // Preserve category filter when navigating to provider detail
    const categoryParam = category as CategoryId;
    if (categoryParam) {
      router.push(`/provider/${id}?fromCategory=${categoryParam}`);
    } else {
      router.push(`/provider/${id}`);
    }
  };

  const handleFilterChange = (filters: MarketplacePageProps) => {
    const query: Record<string, string | string[] | number> = {};
    
    if (filters.category) query.category = filters.category;
    if (filters.subcategory && filters.subcategory.length > 0) query.subcategory = filters.subcategory;
    if (filters.location && filters.location !== 'All Countries') query.location = filters.location;
    if (filters.budget != null && filters.budget < BUDGET_MAX) query.budget = filters.budget.toString();
    if (filters.sort && filters.sort !== 'Newest') query.sort = filters.sort;
    if (filters.page && filters.page > 1) query.page = filters.page.toString();
    if (filters.search) query.search = filters.search;

    // Check if query actually changed to prevent unnecessary updates
    const queryString = JSON.stringify(query);
    if (queryString !== lastQueryRef.current) {
      lastQueryRef.current = queryString;
      router.replace({
        pathname: '/marketplace',
        query,
      }, undefined, { shallow: true, scroll: false });
    }
  };

  // ========== RENDER ==========
  // Wait until the URL is read, so filters in the address survive a refresh
  // `mounted` keeps the first browser render equal to the server render (no hydration error)
  if (!mounted || !router.isReady) {
    return (
      <div className="app-container" style={{ minHeight: '100vh' }}>
        <main className="main-content">
          <MarketplaceBanner container={BANNER_CONTAINER} />
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <MarketplaceModals getInitialCategory={getInitialCategory} subcategory={subcategory} location={location} budget={budget} getInitialSort={getInitialSort} page={page} search={search} handleSelectProvider={handleSelectProvider} handleFilterChange={handleFilterChange} />
      <Footer />
    </div>
  );
}
