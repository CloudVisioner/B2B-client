import { Loader2, AlertCircle } from 'lucide-react';
import { tr, msg } from '../../i18n';
import { friendlyError } from '../../utils/friendlyError';
import ProviderCard from './ProviderCard';
import { MarketplacePagination } from './MarketplacePagination';
import { useMarketplaceSearch } from './useMarketplaceSearch';
import { useMarketplaceResults } from './useMarketplaceResults';

interface ProviderGridProps {
  loading: ReturnType<typeof useMarketplaceSearch>['loading'];
  providers: ReturnType<typeof useMarketplaceResults>['providers'];
  error: ReturnType<typeof useMarketplaceSearch>['error'];
  refetch: ReturnType<typeof useMarketplaceSearch>['refetch'];
  setSelectedCatId: ReturnType<typeof useMarketplaceSearch>['setSelectedCatId'];
  setSortBy: ReturnType<typeof useMarketplaceSearch>['setSortBy'];
  resetAllFilters: () => void;
  paginatedProviders: ReturnType<typeof useMarketplaceResults>['paginatedProviders'];
  onSelectProvider: (id: string) => void;
  getImageUrl: ReturnType<typeof useMarketplaceSearch>['getImageUrl'];
  totalPages: ReturnType<typeof useMarketplaceResults>['totalPages'];
  setCurrentPage: ReturnType<typeof useMarketplaceSearch>['setCurrentPage'];
  currentPage: ReturnType<typeof useMarketplaceSearch>['currentPage'];
}

export function ProviderGrid({ loading, providers, error, refetch, setSelectedCatId, setSortBy, resetAllFilters, paginatedProviders, onSelectProvider, getImageUrl, totalPages, setCurrentPage, currentPage }: ProviderGridProps) {
  return (
    <div className="w-full">
      {/* Loading State */}
      {loading && providers.length === 0 && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">{tr('Loading providers...')}</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 mb-8">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            <div className="flex-1">
              <h3 className="font-bold text-red-900 dark:text-red-200 mb-1">{tr('Error loading provider organizations')}</h3>
              <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                {friendlyError(error, msg('the providers'))}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
            >
              {tr('Try Again')}
            </button>
            <button
              onClick={() => {
                setSelectedCatId('it-software');
                setSortBy(msg('Newest'));
                resetAllFilters();
                setTimeout(() => refetch(), 100);
              }}
              className="px-4 py-2 bg-white border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
            >
              {tr('Reset Filters')}
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && providers.length === 0 && (
        <div className="text-center py-20">
          <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">{tr('No providers match')}</p>
          <p className="text-slate-500 dark:text-slate-500 text-sm mb-5">{tr('Try a different search or remove some filters.')}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            {tr('Clear filters')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {paginatedProviders.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            onSelect={onSelectProvider}
            resolveImage={getImageUrl}
          />
        ))}
      </div>

      {/* Pagination - Below Products */}
      {!loading && !error && totalPages > 1 && (
        <MarketplacePagination
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          loading={loading}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}
