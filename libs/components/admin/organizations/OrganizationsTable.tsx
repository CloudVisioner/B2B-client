import { tr } from '../../../i18n';
import { DemoBadge } from '../Badges';
import { isBuyerOrgType, isProviderOrgType, formatOrgActivity } from './orgDisplay';
import { codeLabel } from '../../../i18n/labels';

type OrganizationsTableProps =
  Record<'orgsError' | 'organizations' | 'setSelectedOrg', any>
  & {
    orgsLoading: boolean; formatDate: (dateString: string) => string;
    handleSuspendOrg: (orgId: string) => Promise<void>; handleActivateOrg: (orgId: string) => Promise<void>;
  };

type OrganizationRowActionsProps = Pick<OrganizationsTableProps, 'setSelectedOrg' | 'handleSuspendOrg' | 'handleActivateOrg'>
  & { org: any };

function OrganizationRowActions({ setSelectedOrg, org, handleSuspendOrg, handleActivateOrg }: OrganizationRowActionsProps) {
  return (
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSelectedOrg(org)}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title={tr('View Details')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
        </button>
        {org.organizationStatus === 'ACTIVE' ? (
          <button
            onClick={() => handleSuspendOrg(org._id)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            title={tr('Suspend')}
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">block</span>
          </button>
        ) : (
          <button
            onClick={() => handleActivateOrg(org._id)}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
            title={tr('Activate')}
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">check_circle</span>
          </button>
        )}
      </div>
    </td>
  );
}

type OrganizationRowCellsProps = Pick<OrganizationsTableProps, 'formatDate' | 'setSelectedOrg' | 'handleSuspendOrg' | 'handleActivateOrg'>
  & { org: any };

function OrganizationRowCells({ org, formatDate, setSelectedOrg, handleSuspendOrg, handleActivateOrg }: OrganizationRowCellsProps) {
  return (
    <tr key={org._id} className="hover:bg-slate-50 transition-colors">
      <td className="px-6 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">{org.organizationName} <DemoBadge show={org.isDemo} /></p>
          <p className="text-xs text-slate-500">{org.organizationIndustry && tr(org.organizationIndustry)}</p>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isBuyerOrgType(org.organizationType) ? 'bg-blue-100 text-blue-700' :
                  isProviderOrgType(org.organizationType) ? 'bg-emerald-100 text-emerald-700' :
                  'bg-slate-100 text-slate-700'
                }`}>
          {isBuyerOrgType(org.organizationType) ? tr('role|Buyer') : isProviderOrgType(org.organizationType) ? tr('role|Provider') : org.organizationType}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm text-slate-600">{org.organizationCountry}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    org.organizationStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
            {codeLabel('account', org.organizationStatus)}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="max-w-[14rem] text-sm font-medium leading-snug text-slate-700">
          {formatOrgActivity(org)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm text-slate-500">{formatDate(org.createdAt)}</span>
      </td>
      <OrganizationRowActions setSelectedOrg={setSelectedOrg} org={org} handleSuspendOrg={handleSuspendOrg} handleActivateOrg={handleActivateOrg} />
    </tr>
  );
}

export function OrganizationsTable({ orgsLoading, orgsError, organizations, formatDate, setSelectedOrg, handleSuspendOrg, handleActivateOrg }: OrganizationsTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Organization')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Type')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Country')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Activity')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orgsLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('Loading organizations...')}
                </td>
              </tr>
            ) : orgsError ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-red-500">{tr('Error loading organizations: {message}', { message: orgsError.message })}</td>
              </tr>
            ) : organizations.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('No organizations found')}
                </td>
              </tr>
            ) : (
              organizations.map((org: any) => (
              <OrganizationRowCells key={org._id} org={org} formatDate={formatDate} setSelectedOrg={setSelectedOrg} handleSuspendOrg={handleSuspendOrg} handleActivateOrg={handleActivateOrg} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
