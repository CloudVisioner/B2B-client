import { tr } from '../../../i18n';
import { isBuyerOrgType, isProviderOrgType, formatOrgActivity } from './orgDisplay';
import { codeLabel } from '../../../i18n/labels';

interface OrganizationDetailModalProps {
  setSelectedOrg: any;
  selectedOrg: any;
}

export function OrganizationDetailModal({ setSelectedOrg, selectedOrg }: OrganizationDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">{tr('Organization Details')}</h3>
          <button
            onClick={() => setSelectedOrg(null)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Organization Name')}</label>
              <p className="text-sm text-slate-900">{selectedOrg.organizationName}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Type')}</label>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          isBuyerOrgType(selectedOrg.organizationType) ? 'bg-blue-100 text-blue-700' :
                          isProviderOrgType(selectedOrg.organizationType) ? 'bg-emerald-100 text-emerald-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                {isBuyerOrgType(selectedOrg.organizationType) ? tr('role|Buyer') : isProviderOrgType(selectedOrg.organizationType) ? tr('role|Provider') : selectedOrg.organizationType}
              </span>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Country')}</label>
              <p className="text-sm text-slate-900">{selectedOrg.organizationCountry}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Status')}</label>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          selectedOrg.organizationStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                {codeLabel('account', selectedOrg.organizationStatus)}
              </span>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Industry')}</label>
              <p className="text-sm text-slate-900">{selectedOrg.organizationIndustry && tr(selectedOrg.organizationIndustry)}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Members')}</label>
              <p className="text-sm text-slate-900">{selectedOrg.memberCount}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-slate-900 mb-2">{tr('Activity')}</h4>
            <p className="text-sm text-slate-700">{formatOrgActivity(selectedOrg)}</p>
          </div>
        </div>
        <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            onClick={() => setSelectedOrg(null)}
            className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold transition-colors"
          >
            {tr('Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
