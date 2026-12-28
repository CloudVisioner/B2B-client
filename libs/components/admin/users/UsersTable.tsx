import { tr } from '../../../i18n';
import { DemoBadge } from '../Badges';
import { codeLabel } from '../../../i18n/labels';
import { getTokenUserId } from '../../../auth';

type UsersTableProps =
  Record<'usersError' | 'users' | 'setSelectedUser', any>
  & {
    usersLoading: boolean; formatDate: (dateString: string) => string;
    handleSuspendUser: (userId: string) => Promise<void>; handleActivateUser: (userId: string) => Promise<void>;
  };

type UserRowActionsProps = Pick<UsersTableProps, 'setSelectedUser' | 'handleSuspendUser' | 'handleActivateUser'>
  & { user: any };

function UserRowActions({ setSelectedUser, user, handleSuspendUser, handleActivateUser }: UserRowActionsProps) {
  return (
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSelectedUser(user)}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title={tr('View Details')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
        </button>
        {user._id !== getTokenUserId() && (
        <button
          onClick={() => user.userStatus === 'ACTIVE' ? handleSuspendUser(user._id) : handleActivateUser(user._id)}
          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
          title={user.userStatus === 'ACTIVE' ? tr('Suspend') : tr('Activate')}
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">
            {user.userStatus === 'ACTIVE' ? 'block' : 'check_circle'}
          </span>
        </button>
        )}
      </div>
    </td>
  );
}

type UserRowCellsProps = Pick<UsersTableProps, 'formatDate' | 'setSelectedUser' | 'handleSuspendUser' | 'handleActivateUser'>
  & { user: any };

function UserRowCells({ user, formatDate, setSelectedUser, handleSuspendUser, handleActivateUser }: UserRowCellsProps) {
  return (
    <tr key={user._id} className="hover:bg-slate-50 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm font-mono text-slate-600">{user._id.slice(-8)}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="mr-2 text-sm font-semibold text-slate-900">{user.userNick}</span>
        <DemoBadge show={user.isDemo} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm text-slate-600">{user.userEmail}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm text-slate-600">{user.organizationName}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.userRole === 'BUYER' ? 'bg-blue-100 text-blue-700' :
                  user.userRole === 'SERVICE_PROVIDER' || user.userRole === 'PROVIDER' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-purple-100 text-purple-700'
                }`}>
          {codeLabel('role', user.userRole)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.userStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-red-100 text-red-700'
                }`}>
          {codeLabel('account', user.userStatus)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm text-slate-500">{formatDate(user.createdAt)}</span>
      </td>
      <UserRowActions setSelectedUser={setSelectedUser} user={user} handleSuspendUser={handleSuspendUser} handleActivateUser={handleActivateUser} />
    </tr>
  );
}

export function UsersTable({ usersLoading, usersError, users, formatDate, setSelectedUser, handleSuspendUser, handleActivateUser }: UsersTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('ID')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Name')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Email')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Company')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Role')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">{tr('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {usersLoading ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-slate-500">
                  {tr('Loading users...')}
                </td>
              </tr>
            ) : usersError ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-red-500">{tr('Error loading users: {message}', { message: usersError.message })}</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-slate-500">
                  {tr('No users found')}
                </td>
              </tr>
            ) : (
              users.map((user: any) => (
                <UserRowCells key={user._id} user={user} formatDate={formatDate} setSelectedUser={setSelectedUser} handleSuspendUser={handleSuspendUser} handleActivateUser={handleActivateUser} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
