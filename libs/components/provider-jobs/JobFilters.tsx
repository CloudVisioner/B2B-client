import { tr } from '../../i18n';
import { useJobBoardState } from './hooks/useJobBoardState';
import { useJobCategories } from './hooks/useJobCategories';

interface JobFiltersProps {
  searchQuery: ReturnType<typeof useJobBoardState>['searchQuery'];
  setSearchQuery: ReturnType<typeof useJobBoardState>['setSearchQuery'];
  setCurrentPage: ReturnType<typeof useJobBoardState>['setCurrentPage'];
  selectedCategory: ReturnType<typeof useJobBoardState>['selectedCategory'];
  setSelectedCategory: ReturnType<typeof useJobBoardState>['setSelectedCategory'];
  setSelectedSubcategory: ReturnType<typeof useJobBoardState>['setSelectedSubcategory'];
  categories: string[];
  CATEGORY_MAP: ReturnType<typeof useJobCategories>['CATEGORY_MAP'];
  selectedSubcategory: ReturnType<typeof useJobBoardState>['selectedSubcategory'];
  availableSubcategories: string[];
  SUBCATEGORY_LABELS: ReturnType<typeof useJobCategories>['SUBCATEGORY_LABELS'];
}

export function JobFilters({ searchQuery, setSearchQuery, setCurrentPage, selectedCategory, setSelectedCategory, setSelectedSubcategory, categories, CATEGORY_MAP, selectedSubcategory, availableSubcategories, SUBCATEGORY_LABELS }: JobFiltersProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            {tr('Search Jobs')}
          </label>
          <div className="relative">
            <span translate="no" className="notranslate material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset to first page
              }}
              placeholder={tr('Search by title or description...')}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            {tr('Category')}
          </label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedSubcategory('all'); // Reset subcategory when category changes
                setCurrentPage(1); // Reset to first page
              }}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? tr('All Categories') : CATEGORY_MAP[cat]?.label || cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            {tr('Subcategory')}
          </label>
            <select
              value={selectedSubcategory}
              onChange={(e) => {
                setSelectedSubcategory(e.target.value);
                setCurrentPage(1); // Reset to first page
              }}
              disabled={selectedCategory === 'all'}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {availableSubcategories.map(sub => (
              <option key={sub} value={sub}>
                {sub === 'all' ? tr('All Subcategories') : SUBCATEGORY_LABELS[sub] || sub}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
