import { oneOf } from '../../libs/graphql/oneOf';
import { UserRole, UserStatus } from '../../libs/graphql/schema.generated';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, getTokenUserId, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_USERS } from '../../apollo/admin/query';
import { SUSPEND_USER, ACTIVATE_USER, SET_USER_ADMIN } from '../../apollo/admin/mutation';
import { DemoBadge } from '../../libs/components/admin/Badges';
import { tr, dateLocale } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';

export default function AdminUsersPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const { data: usersData, loading: usersLoading, error: usersError, refetch: refetchUsers } = useQuery(GET_ALL_USERS, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(roleFilter !== 'all' && { userRole: roleFilter }),
          ...(statusFilter !== 'all' && { userStatus: statusFilter }),
          ...(searchTerm && { text: searchTerm }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });

  const [suspendUser] = useMutation(SUSPEND_USER);
  const [activateUser] = useMutation(ACTIVATE_USER);
  const [setUserAdmin] = useMutation(SET_USER_ADMIN);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/admin/login');
      return;
    }
    const role = getTokenRole();
    if (role && !isAdminPortalRole(role)) {
      router.push(role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard');
      return;
    }
  }, [router, currentUser]);

  const users = usersData?.getAllUsers?.list || [];
  const totalUsers = usersData?.getAllUsers?.metaCounter?.[0]?.total || 0;

  const handleSuspendUser = async (userId: string) => {
    if (!confirm(tr('Are you sure you want to suspend this user?'))) return;
    try {
      await suspendUser({ variables: { userId } });
      await refetchUsers();
      alert(tr('User suspended successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to suspend user') }));
    }
  };

  const handleActivateUser = async (userId: string) => {
    if (!confirm(tr('Are you sure you want to activate this user?'))) return;
    try {
      await activateUser({ variables: { userId } });
      await refetchUsers();
      alert(tr('User activated successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to activate user') }));
    }
  };

  const handleSetAdmin = async (user: any, makeAdmin: boolean) => {
    const question = makeAdmin ? tr('Make {name} an admin?', { name: user.userNick }) : tr('Remove the admin role from {name}?', { name: user.userNick });
    if (!confirm(question)) return;
    try {
      await setUserAdmin({ variables: { userId: user._id, makeAdmin } });
      await refetchUsers();
      setSelectedUser(null);
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to change the role') }));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(dateLocale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="hidden w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white md:block"></div>
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b"></div>
          <main className="flex-1 overflow-y-auto"></main>
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const role = getTokenRole();
  if (role && !isAdminPortalRole(role)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Users Management')} subtitle={tr('View and manage all platform users')} />

        {/* ── Scrollable Body ── */}
        <main className="flex-1 overflow-y-auto bg-dashboard-canvas">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
            {/* Filters */}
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

            {/* Users Table */}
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
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {totalUsers > limit && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-slate-600">{tr('Showing {from} to {to} of {total}', { from: (page - 1) * limit + 1, to: Math.min(page * limit, totalUsers), total: totalUsers })}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50">{tr('Previous')}</button>
                  <button onClick={() => setPage(p => p + 1)} disabled={page * limit >= totalUsers} className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50">{tr('Next')}</button>
                </div>
              </div>
            )}

            {/* User Detail Modal */}
            {selectedUser && (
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
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
