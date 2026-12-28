import { tr, currency } from '../../i18n';
import { CATEGORIES } from './marketplaceCategories';
import Flag, { flagCode } from '../common/Flag';
import { COUNTRIES, BUDGET_MAX, BUDGET_STEP } from './providerDisplay';
import { ChevronDown, CheckCircle } from 'lucide-react';
import { useMarketplaceSearch } from './useMarketplaceSearch';

type MarketplaceFiltersPanelProps =
  Pick<ReturnType<typeof useMarketplaceSearch>,
    'selectedCatId' | 'selectedLocation' | 'currentCategory' | 'activeSubCats' | 'maxBudget'>
  & {
    handleCategoryChange: any; labelCls: "text-sm font-bold text-slate-500 dark:text-slate-400";
    handleLocationChange: (location: string) => void; toggleSubCat: (id: string) => void;
    handleBudgetChange: (budget: number) => void;
  };

function FiltersPanelHeader({ handleCategoryChange, selectedCatId }: Pick<MarketplaceFiltersPanelProps, 'handleCategoryChange' | 'selectedCatId'>) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {CATEGORIES.map(cat => (
        <button
          key={cat.id}
          onClick={() => handleCategoryChange(cat.id)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-base font-semibold transition-all ${selectedCatId === cat.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-indigo-900/50' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-200 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20'}`}
        >
          <cat.icon className={`w-5 h-5 ${selectedCatId === cat.id ? 'text-white' : 'text-indigo-600'}`} />
          {tr(cat.name)}
        </button>
      ))}
    </div>
  );
}

function BudgetFilter({ labelCls, handleBudgetChange, maxBudget }: Pick<MarketplaceFiltersPanelProps, 'labelCls' | 'handleBudgetChange' | 'maxBudget'>) {
  return (
    <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between">
        <h4 className={labelCls}>{tr('Budget')}</h4>
        <button
          type="button"
          onClick={() => handleBudgetChange(BUDGET_MAX)}
          className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          {tr('Reset')}
        </button>
      </div>
      <div className="space-y-4">
        <div className="flex justify-between items-center text-base font-bold text-slate-500 dark:text-slate-400">
          <span>{maxBudget < BUDGET_MAX ? tr('Up to') : tr('Any price')}</span>
          <span className="text-slate-900 dark:text-white">
            {maxBudget < BUDGET_MAX ? tr('${maxBudget}/hr', { maxBudget: maxBudget }) : tr('${BUDGET_MAX}+/hr', { BUDGET_MAX: BUDGET_MAX })}
          </span>
        </div>
        <input
          type="range" min="0" max={BUDGET_MAX} step={BUDGET_STEP}
          value={maxBudget}
          aria-label={tr('Maximum hourly budget')}
          onChange={(e) => handleBudgetChange(parseInt(e.target.value))}
          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
        <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
          <span>$0</span>
          <span>{currency()}{BUDGET_MAX}+</span>
        </div>
      </div>
    </div>
  );
}

export function MarketplaceFiltersPanel({ labelCls, handleCategoryChange, selectedCatId, selectedLocation, handleLocationChange, currentCategory, activeSubCats, toggleSubCat, handleBudgetChange, maxBudget }: MarketplaceFiltersPanelProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h4 className={labelCls}>{tr('Category')}</h4>
        <FiltersPanelHeader handleCategoryChange={handleCategoryChange} selectedCatId={selectedCatId} />
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>{tr('Country')}</h4>
        <div className="relative">
          <select
            value={selectedLocation}
            onChange={(e) => handleLocationChange(e.target.value)}
            style={flagCode(selectedLocation) ? { paddingLeft: '3.25rem' } : undefined}
            className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-3 pl-4 pr-10 text-base dark:text-white focus:outline-none cursor-pointer hover:border-indigo-200 dark:hover:border-indigo-600 transition-colors"
          >
            {COUNTRIES.map(c => (
              <option key={c.name} value={c.name}>{tr(c.name)}</option>
            ))}
          </select>
          <Flag code={flagCode(selectedLocation)} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>{tr('Subcategories')}</h4>
        <div className="space-y-3">
          {currentCategory.subCategories.map((item) => (
            <label key={item.id} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  className="peer appearance-none w-5 h-5 border border-slate-200 dark:border-slate-600 rounded checked:bg-indigo-600 checked:border-indigo-600 transition-all bg-white dark:bg-slate-700"
                  checked={activeSubCats.includes(item.id)}
                  onChange={() => toggleSubCat(item.id)}
                />
                <CheckCircle className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
              </div>
              <span className="text-base text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{tr(item.name)}</span>
            </label>
          ))}
        </div>
      </div>

      <BudgetFilter labelCls={labelCls} handleBudgetChange={handleBudgetChange} maxBudget={maxBudget} />
    </div>
  );
}
