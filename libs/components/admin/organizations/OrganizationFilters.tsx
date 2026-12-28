import { tr } from '../../../i18n';
import { oneOf } from '../../../graphql/oneOf';
import { OrganizationType, OrganizationStatus } from '../../../graphql/schema.generated';

type OrganizationFiltersProps =
  Record<'setSearchTerm' | 'setTypeFilter' | 'setStatusFilter', any>
  & {
    searchTerm: string; typeFilter: OrganizationType | "all"; statusFilter: "all" | OrganizationStatus;
  };

export function OrganizationFilters({ searchTerm, setSearchTerm, typeFilter, setTypeFilter, statusFilter, setStatusFilter }: OrganizationFiltersProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Search')}</label>
          <div className="relative">
            <span translate="no" className="absolute left-3 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={tr('Search organizations...')}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Type')}</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(oneOf(OrganizationType, e.target.value, 'all' as const))}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="all">{tr('All Types')}</option>
            <option value="BUYER">{tr('role|Buyer')}</option>
            <option value="SERVICE_PROVIDER">{tr('role|Provider')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(oneOf(OrganizationStatus, e.target.value, 'all' as const))}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="all">{tr('All Status')}</option>
            <option value="ACTIVE">{tr('Active')}</option>
            <option value="SUSPENDED">{tr('Suspended')}</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={() => {
              setSearchTerm('');
              setTypeFilter('all');
              setStatusFilter('all');
            }}
            className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
          >
            {tr('Reset Filters')}
          </button>
        </div>
      </div>
    </div>
  );
}
