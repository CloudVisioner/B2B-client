import { useEffect, useRef } from 'react';

type UseMarketplaceUrlSyncProps =
  Record<'setSearchQuery' | 'setCurrentPage' | 'resultsRef', any>
  & { searchInput: string; searchQuery: string; currentPage: number; filtersOpen: boolean };

export function useMarketplaceUrlSync({ searchInput, searchQuery, setSearchQuery, setCurrentPage, resultsRef, currentPage, filtersOpen }: UseMarketplaceUrlSyncProps) {
  // Typing in the search box updates the real query after a short pause (saves backend calls)
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== searchQuery) {
        setSearchQuery(searchInput.trim());
        setCurrentPage(1);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput, searchQuery]);

  // When the page changes, scroll smoothly back to the top of the results.
  const firstPageRender = useRef(true);
  useEffect(() => {
    if (firstPageRender.current) {
      firstPageRender.current = false;
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [currentPage]);

  // Lock page scroll while the filter sheet is open (phones)
  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [filtersOpen]);
}
