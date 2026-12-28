import { tr } from '../../../i18n';
import { codeLabel } from '../../../i18n/labels';
import { getTokenUserId, isAdminPortalRole } from '../../../auth';

type UserDetailModalProps =
  Record<'setSelectedUser' | 'selectedUser', any>
  & {
    formatDate: (dateString: string) => string; handleSetAdmin: (user: any, makeAdmin: boolean) => Promise<void>;
  };

function UserDetailActions({ setSelectedUser, selectedUser, handleSetAdmin }: Pick<UserDetailModalProps, 'setSelectedUser' | 'selectedUser' | 'handleSetAdmin'>) {
  return (
    <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
      <button
        onClick={() => setSelectedUser(null)}
        className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold transition-colors"
      >
        {tr('Close')}
      </button>
      {selectedUser._id !== getTokenUserId() && !selectedUser.isDemo && (
        <button
          onClick={() => handleSetAdmin(selectedUser, !isAdminPortalRole(selectedUser.userRole))}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
        >
          {isAdminPortalRole(selectedUser.userRole) ? tr('Remove admin') : tr('Make admin')}
        </button>
      )}
    </div>
  );
}

export function UserDetailModal({ setSelectedUser, selectedUser, formatDate, handleSetAdmin }: UserDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">{tr('User Details')}</h3>
          <button
            onClick={() => setSelectedUser(null)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('User ID')}</label>
            <p className="text-sm text-slate-900 font-mono">{selectedUser._id}</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Username')}</label>
            <p className="text-sm text-slate-900">{selectedUser.userNick}</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Email')}</label>
            <p className="text-sm text-slate-900">{selectedUser.userEmail}</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Role')}</label>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedUser.userRole === 'BUYER' ? 'bg-blue-100 text-blue-700' :
                        selectedUser.userRole === 'SERVICE_PROVIDER' || selectedUser.userRole === 'PROVIDER' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
              {codeLabel('role', selectedUser.userRole)}
            </span>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Status')}</label>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedUser.userStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-red-100 text-red-700'
                      }`}>
              {codeLabel('account', selectedUser.userStatus)}
            </span>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Created At')}</label>
            <p className="text-sm text-slate-900">{formatDate(selectedUser.createdAt)}</p>
          </div>
        </div>
        <UserDetailActions setSelectedUser={setSelectedUser} selectedUser={selectedUser} handleSetAdmin={handleSetAdmin} />
      </div>
    </div>
  );
}
