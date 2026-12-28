import { ChevronLeft, ChevronRight } from 'lucide-react';
import { tr } from '../../i18n';
import { useMarketplaceSearch } from './useMarketplaceSearch';
import { useMarketplaceResults } from './useMarketplaceResults';

interface MarketplacePaginationProps {
  setCurrentPage: ReturnType<typeof useMarketplaceSearch>['setCurrentPage'];
  currentPage: ReturnType<typeof useMarketplaceSearch>['currentPage'];
  loading: ReturnType<typeof useMarketplaceSearch>['loading'];
  totalPages: ReturnType<typeof useMarketplaceResults>['totalPages'];
}

export function MarketplacePagination({ setCurrentPage, currentPage, loading, totalPages }: MarketplacePaginationProps) {
  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
        disabled={currentPage === 1 || loading}
        className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>{tr('Prev')}</span>
      </button>
      <div className="flex items-center gap-1">
        {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
          let pageNum: number;
          if (totalPages <= 10) {
            pageNum = i + 1;
          } else if (currentPage <= 5) {
            pageNum = i + 1;
          } else if (currentPage >= totalPages - 4) {
            pageNum = totalPages - 9 + i;
          } else {
            pageNum = currentPage - 4 + i;
          }

          return (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              disabled={loading}
              className={`w-10 h-10 text-sm font-semibold rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? 'bg-indigo-600 dark:bg-indigo-500 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                          }`}
            >
              {pageNum}
            </button>
          );
        })}
      </div>
      <button
        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
        disabled={currentPage === totalPages || loading}
        className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
      >
        <span>{tr('Next')}</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
