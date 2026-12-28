import { tr } from '../../i18n';
import { useJobBoardState } from './hooks/useJobBoardState';
import { useFilteredJobs } from './hooks/useFilteredJobs';

interface JobsPaginationProps {
  setCurrentPage: ReturnType<typeof useJobBoardState>['setCurrentPage'];
  currentPage: ReturnType<typeof useJobBoardState>['currentPage'];
  filteredJobs: ReturnType<typeof useFilteredJobs>['filteredJobs'];
  cardsPerPage: ReturnType<typeof useJobBoardState>['cardsPerPage'];
}

export function JobsPagination({ setCurrentPage, currentPage, filteredJobs, cardsPerPage }: JobsPaginationProps) {
  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
        disabled={currentPage === 1}
        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-base">chevron_left</span>
        {tr('Previous')}
      </button>
      <div className="flex items-center gap-1">
        {Array.from({ length: Math.ceil(filteredJobs.length / cardsPerPage) }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                              currentPage === page
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
          >
            {page}
          </button>
        ))}
      </div>
      <button
        onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredJobs.length / cardsPerPage), prev + 1))}
        disabled={currentPage >= Math.ceil(filteredJobs.length / cardsPerPage)}
        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {tr('Next')}
        <span translate="no" className="notranslate material-symbols-outlined text-base">chevron_right</span>
      </button>
    </div>
  );
}
