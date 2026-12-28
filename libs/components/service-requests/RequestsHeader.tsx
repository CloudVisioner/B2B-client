import { Header } from '../dashboard/Header';
import { tr } from '../../i18n';
import { useBuyerRequests } from './hooks/useBuyerRequests';
import { useRequestQuotes } from './hooks/useRequestQuotes';
import { useRequestFilters } from './hooks/useRequestFilters';

interface RequestsHeaderProps {
  loading: ReturnType<typeof useBuyerRequests>['loading'];
  metaCounter: ReturnType<typeof useRequestQuotes>['metaCounter'];
  searchQuery: ReturnType<typeof useRequestFilters>['searchQuery'];
  setSearchQuery: ReturnType<typeof useRequestFilters>['setSearchQuery'];
  statusFilter: ReturnType<typeof useRequestFilters>['statusFilter'];
  setStatusFilter: ReturnType<typeof useRequestFilters>['setStatusFilter'];
  sortBy: ReturnType<typeof useRequestFilters>['sortBy'];
  setSortBy: ReturnType<typeof useRequestFilters>['setSortBy'];
}

export function RequestsHeader({ loading, metaCounter, searchQuery, setSearchQuery, statusFilter, setStatusFilter, sortBy, setSortBy }: RequestsHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200 flex-shrink-0">
      <Header title={tr('My Service Requests')} subtitle={loading ? tr('Loading...') : tr('{total} Total Requests', { total: metaCounter.total })} />

      {/* Search & filters */}
      <div className="px-8 py-3 bg-white border-t border-slate-100 flex items-center gap-4">
        <div className="relative flex-1">
          <span translate="no" className="notranslate material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-[var(--primary)] focus:border-[var(--primary)] placeholder:text-slate-400"
            placeholder={tr('Search requests...')}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-[var(--primary)] focus:border-[var(--primary)] px-3 py-2.5 pr-10 min-w-[140px]"
          >
            <option value="all">{tr('All Statuses')}</option>
            <option value="draft">{tr('Draft')}</option>
            <option value="open">{tr('Open')}</option>
            <option value="active">{tr('Active')}</option>
            <option value="completed">{tr('Completed')}</option>
            <option value="closed">{tr('Closed')}</option>
            <option value="cancelled">{tr('Cancelled')}</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-[var(--primary)] focus:border-[var(--primary)] px-3 py-2.5 pr-10 min-w-[140px]"
          >
            <option value="newest">{tr('Newest First')}</option>
            <option value="budget">{tr('Budget High-Low')}</option>
            <option value="deadline">{tr('Deadline')}</option>
          </select>
        </div>
      </div>
    </div>
  );
}
