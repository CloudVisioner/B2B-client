/** Filters, table and paging of the admin quotes page. */
import { oneOf } from '../../../graphql/oneOf';
import { QuoteStatus } from '../../../graphql/schema.generated';
import React from 'react';
import { filterDateBounds, filterDateError } from '@/libs/utils/filterDate';
import { tr } from '../../../i18n';
import { codeLabel } from '../../../i18n/labels';

type AdminQuoteFiltersProps = Record<'statusFilter' | 'setStatusFilter', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>> };

function AdminQuoteFilters({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter }: AdminQuoteFiltersProps) {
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
            placeholder={tr('Company or request title')}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(oneOf(QuoteStatus, e.target.value, 'all' as const))}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">{tr('All Status')}</option>
          {Object.values(QuoteStatus).map((s) => <option key={s} value={s}>{codeLabel('quote', s)}</option>)}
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

type AdminQuotesBodyProps = Record<'statusFilter' | 'setStatusFilter', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>>; startDate: string; setStartDate: React.Dispatch<React.SetStateAction<string>>; endDate: string; setEndDate: React.Dispatch<React.SetStateAction<string>> };

export function AdminQuotesBody({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, startDate, setStartDate, endDate, setEndDate }: AdminQuotesBodyProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
      <div className="space-y-4">
        <AdminQuoteFilters searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} />
        {dateRangeFilter === 'custom' && (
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
        )}
        <div className="pt-2 border-t border-slate-200">
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setDateRangeFilter('all');
              setStartDate('');
              setEndDate('');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
          >
            {tr('Reset All Filters')}
          </button>
        </div>
      </div>
    </div>
  );
}
