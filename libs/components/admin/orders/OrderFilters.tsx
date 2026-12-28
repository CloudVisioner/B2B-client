import { tr } from '../../../i18n';
import { oneOf } from '../../../graphql/oneOf';
import { OrderStatus } from '../../../graphql/schema.generated';
import { ORDER_STATUSES } from './orderStatus';
import { codeLabel } from '../../../i18n/labels';
import { filterDateBounds, filterDateError } from '@/libs/utils/filterDate';
import NumericInput from '../../common/NumericInput';

type OrderFiltersProps =
  Record<
    'setSearchTerm' | 'setStatusFilter' | 'setDateRangeFilter' | 'setStartDate' | 'setEndDate' | 'setAmountMin'
    | 'setAmountMax',
    any>
  & {
    searchTerm: string; statusFilter: OrderStatus | "all"; dateRangeFilter: string; startDate: string;
    endDate: string; amountMin: string; amountMax: string;
  };

function OrderDateFilters({ startDate, setStartDate, endDate, setEndDate }: Pick<OrderFiltersProps, 'startDate' | 'setStartDate' | 'endDate' | 'setEndDate'>) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Start Date')}</label>
        <input
          type="date"
          aria-label={tr('Start Date')}
          min={filterDateBounds().min}
          max={filterDateBounds().max}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {filterDateError(startDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(startDate)}</p>}
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('End Date')}</label>
        <input
          type="date"
          aria-label={tr('End Date')}
          min={filterDateBounds().min}
          max={filterDateBounds().max}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {filterDateError(endDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(endDate)}</p>}
      </div>
    </div>
  );
}

type OrderSearchAndStatusProps = Pick<OrderFiltersProps, 'searchTerm' | 'setSearchTerm' | 'statusFilter' | 'setStatusFilter' | 'dateRangeFilter' | 'setDateRangeFilter'>;

function OrderSearchAndStatus({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter }: OrderSearchAndStatusProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Search')}</label>
        <div className="relative">
          <span translate="no" className="absolute left-3 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400 text-lg">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={tr('Company, request title or order ID')}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(oneOf(OrderStatus, e.target.value, 'all' as const))}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">{tr('All Status')}</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{codeLabel('order', s)}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Date Range')}</label>
        <select
          value={dateRangeFilter}
          onChange={(e) => setDateRangeFilter(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">{tr('All Time')}</option>
          <option value="today">{tr('Today')}</option>
          <option value="week">{tr('Last 7 Days')}</option>
          <option value="month">{tr('Last 30 Days')}</option>
          <option value="custom">{tr('Custom Range')}</option>
        </select>
      </div>
    </div>
  );
}

export function OrderFilters({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, startDate, setStartDate, endDate, setEndDate, amountMin, setAmountMin, amountMax, setAmountMax }: OrderFiltersProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
      <div className="space-y-4">
        {/* First Row: Search and Status */}
        <OrderSearchAndStatus searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} />

        {/* Second Row: Custom Date Range (shown when custom is selected) */}
        {dateRangeFilter === 'custom' && (
          <OrderDateFilters startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} />
        )}

        {/* Third Row: Amount Range */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Min Amount ($)')}</label>
            <NumericInput
              value={amountMin}
              onValueChange={setAmountMin}
              placeholder="0"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Max Amount ($)')}</label>
            <NumericInput
              value={amountMax}
              onValueChange={setAmountMax}
              placeholder={tr('No limit')}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateRangeFilter('all');
                setStartDate('');
                setEndDate('');
                setAmountMin('');
                setAmountMax('');
              }}
              className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
            >
              {tr('Reset All Filters')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
