/** Admin list of users, with suspend, activate and admin role. */
import { UserRole, UserStatus } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_USERS } from '../../apollo/admin/query';
import { SUSPEND_USER, ACTIVATE_USER, SET_USER_ADMIN } from '../../apollo/admin/mutation';
import { tr } from '../../libs/i18n';
import { UserDetailModal } from '../../libs/components/admin/users/UserDetailModal';
import { UsersTable } from '../../libs/components/admin/users/UsersTable';
import { UserFilters } from '../../libs/components/admin/users/UserFilters';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

type AdminUsersBodyProps = Record<'roleFilter' | 'setRoleFilter' | 'statusFilter' | 'setStatusFilter' | 'usersError' | 'users' | 'setSelectedUser' | 'handleSuspendUser' | 'handleActivateUser' | 'totalUsers' | 'selectedUser' | 'handleSetAdmin', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; usersLoading: boolean; limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>> };

function AdminUsersBody({ searchTerm, setSearchTerm, roleFilter, setRoleFilter, statusFilter, setStatusFilter, usersLoading, usersError, users, setSelectedUser, handleSuspendUser, handleActivateUser, totalUsers, limit, page, setPage, selectedUser, handleSetAdmin }: AdminUsersBodyProps) {
  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      {/* ── Header ── */}
      <AdminHeader title={tr('Users Management')} subtitle={tr('View and manage all platform users')} />

      {/* ── Scrollable Body ── */}
      <main className="flex-1 overflow-y-auto bg-dashboard-canvas">
        <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
          {/* Filters */}
          <UserFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            roleFilter={roleFilter}
            setRoleFilter={setRoleFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
          />

          {/* Users Table */}
          <UsersTable
            usersLoading={usersLoading}
            usersError={usersError}
            users={users}
            formatDate={formatDate}
            setSelectedUser={setSelectedUser}
            handleSuspendUser={handleSuspendUser}
            handleActivateUser={handleActivateUser}
          />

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
            <UserDetailModal
              setSelectedUser={setSelectedUser}
              selectedUser={selectedUser}
              formatDate={formatDate}
              handleSetAdmin={handleSetAdmin}
            />
          )}
        </div>
      </main>
    </div>
  );
}

type UseAdminUsersArgs = Record<'router' | 'currentUser' | 'usersData' | 'refetchUsers' | 'setSelectedUser', any>
  & { setMounted: React.Dispatch<React.SetStateAction<boolean>> };

function useAdminUsers({ router, currentUser, setMounted, usersData, refetchUsers, setSelectedUser }: UseAdminUsersArgs) {
  const [suspendUser] = useMutation(SUSPEND_USER);
  const [activateUser] = useMutation(ACTIVATE_USER);
  const [setUserAdmin] = useMutation(SET_USER_ADMIN);

  useAdminPageGuard(router, currentUser, setMounted);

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

  return { users, handleSuspendUser, handleActivateUser, totalUsers, handleSetAdmin };
}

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

  const { users, handleSuspendUser, handleActivateUser, totalUsers, handleSetAdmin } = useAdminUsers({ router, currentUser, setMounted, usersData, refetchUsers, setSelectedUser });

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
      <AdminUsersBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} roleFilter={roleFilter} setRoleFilter={setRoleFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter} usersLoading={usersLoading} usersError={usersError} users={users} setSelectedUser={setSelectedUser} handleSuspendUser={handleSuspendUser} handleActivateUser={handleActivateUser} totalUsers={totalUsers} limit={limit} page={page} setPage={setPage} selectedUser={selectedUser} handleSetAdmin={handleSetAdmin} />
    </div>
  );
}
