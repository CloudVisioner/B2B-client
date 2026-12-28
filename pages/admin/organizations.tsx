/** Admin list of companies, with suspend and activate. */
import { OrganizationType, OrganizationStatus } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_ORGANIZATIONS } from '../../apollo/admin/query';
import { SUSPEND_ORGANIZATION, ACTIVATE_ORGANIZATION } from '../../apollo/admin/mutation';
import { tr, plural, msg } from '../../libs/i18n';

import { OrganizationDetailModal } from '../../libs/components/admin/organizations/OrganizationDetailModal';
import { OrganizationsTable } from '../../libs/components/admin/organizations/OrganizationsTable';
import { OrganizationFilters } from '../../libs/components/admin/organizations/OrganizationFilters';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

type AdminOrganizationsBodyProps = Record<'typeFilter' | 'setTypeFilter' | 'statusFilter' | 'setStatusFilter' | 'orgsError' | 'organizations' | 'setSelectedOrg' | 'handleSuspendOrg' | 'handleActivateOrg' | 'selectedOrg' | 'totalOrgs', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; orgsLoading: boolean; limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>> };

function AdminOrganizationsBody({ searchTerm, setSearchTerm, typeFilter, setTypeFilter, statusFilter, setStatusFilter, orgsLoading, orgsError, organizations, setSelectedOrg, handleSuspendOrg, handleActivateOrg, selectedOrg, totalOrgs, limit, page, setPage }: AdminOrganizationsBodyProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
        {/* Filters */}
        <OrganizationFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
        />

        {/* Organizations Table */}
        <OrganizationsTable
          orgsLoading={orgsLoading}
          orgsError={orgsError}
          organizations={organizations}
          formatDate={formatDate}
          setSelectedOrg={setSelectedOrg}
          handleSuspendOrg={handleSuspendOrg}
          handleActivateOrg={handleActivateOrg}
        />

        {/* Organization Detail Modal */}
        {selectedOrg && (
          <OrganizationDetailModal setSelectedOrg={setSelectedOrg} selectedOrg={selectedOrg} />
        )}

        {/* Pagination */}
        {totalOrgs > limit && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-600">{plural(totalOrgs, msg('Showing {value} to {Math} of {n} organization'), msg('Showing {value} to {Math} of {n} organizations'), { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalOrgs) })}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                {tr('Previous')}
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page * limit >= totalOrgs}
                className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                {tr('Next')}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

type UseAdminOrganizationsArgs = Record<'typeFilter' | 'statusFilter' | 'router' | 'currentUser' | 'setSelectedOrg', any>
  & { mounted: boolean; page: number; limit: number; searchTerm: string; setMounted: React.Dispatch<React.SetStateAction<boolean>> };

function useAdminOrganizations({ mounted, page, limit, typeFilter, statusFilter, searchTerm, router, currentUser, setMounted, setSelectedOrg }: UseAdminOrganizationsArgs) {
  const { data: orgsData, loading: orgsLoading, error: orgsError, refetch: refetchOrgs } = useQuery(GET_ALL_ORGANIZATIONS, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(typeFilter !== 'all' && { organizationType: typeFilter }),
          ...(statusFilter !== 'all' && { organizationStatus: statusFilter }),
          ...(searchTerm && { organizationName: searchTerm }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });

  const [suspendOrg] = useMutation(SUSPEND_ORGANIZATION);
  const [activateOrg] = useMutation(ACTIVATE_ORGANIZATION);
  const organizations = orgsData?.getAllOrganizations?.list || [];

  useAdminPageGuard(router, currentUser, setMounted);

  const totalOrgs = orgsData?.getAllOrganizations?.metaCounter?.[0]?.total || 0;

  const handleSuspendOrg = async (orgId: string) => {
    if (!confirm(tr('Are you sure you want to suspend this organization?'))) return;
    try {
      await suspendOrg({ variables: { organizationId: orgId } });
      await refetchOrgs();
      alert(tr('Organization suspended successfully'));
      setSelectedOrg(null);
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to suspend organization') }));
    }
  };

  const handleActivateOrg = async (orgId: string) => {
    if (!confirm(tr('Are you sure you want to activate this organization?'))) return;
    try {
      await activateOrg({ variables: { organizationId: orgId } });
      await refetchOrgs();
      setSelectedOrg(null);
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to activate organization') }));
    }
  };

  return { orgsLoading, orgsError, organizations, handleSuspendOrg, handleActivateOrg, totalOrgs };
}

export default function AdminOrganizationsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | OrganizationType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | OrganizationStatus>('all');
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const { orgsLoading, orgsError, organizations, handleSuspendOrg, handleActivateOrg, totalOrgs } = useAdminOrganizations({ mounted, page, limit, typeFilter, statusFilter, searchTerm, router, currentUser, setMounted, setSelectedOrg });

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
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Organizations Management')} subtitle={tr('Review and manage buyer and provider organizations')} />

        {/* ── Scrollable Body ── */}
        <AdminOrganizationsBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} typeFilter={typeFilter} setTypeFilter={setTypeFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter} orgsLoading={orgsLoading} orgsError={orgsError} organizations={organizations} setSelectedOrg={setSelectedOrg} handleSuspendOrg={handleSuspendOrg} handleActivateOrg={handleActivateOrg} selectedOrg={selectedOrg} totalOrgs={totalOrgs} limit={limit} page={page} setPage={setPage} />
      </div>
    </div>
  );
}
