import { tr } from '../../../i18n';
import { oneOf } from '../../../graphql/oneOf';
import { UserRole, UserStatus } from '../../../graphql/schema.generated';

interface UserFiltersProps {
  searchTerm: string;
  setSearchTerm: any;
  roleFilter: UserRole | "all";
  setRoleFilter: any;
  statusFilter: "all" | UserStatus;
  setStatusFilter: any;
}

export function UserFilters({ searchTerm, setSearchTerm, roleFilter, setRoleFilter, statusFilter, setStatusFilter }: UserFiltersProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
      <div className="space-y-4">
        {/* Search, Role, Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                placeholder={tr('Name, email or company')}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Role')}</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(oneOf(UserRole, e.target.value, 'all' as const))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">{tr('All Roles')}</option>
              <option value="BUYER">{tr('role|Buyer')}</option>
              <option value="PROVIDER">{tr('role|Provider')}</option>
              <option value="ADMIN">{tr('Admin')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(oneOf(UserStatus, e.target.value, 'all' as const))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">{tr('All Status')}</option>
              <option value="ACTIVE">{tr('Active')}</option>
              <option value="SUSPENDED">{tr('Suspended')}</option>
            </select>
          </div>
        </div>

        {/* Reset Button */}
        <div className="pt-2 border-t border-slate-200">
          <button
            onClick={() => {
              setSearchTerm('');
              setRoleFilter('all');
              setStatusFilter('all');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
          >
            {tr('Reset All Filters')}
          </button>
        </div>
      </div>
    </div>
  );
}
