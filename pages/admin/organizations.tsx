import { oneOf } from '../../libs/graphql/oneOf';
import { OrganizationType, OrganizationStatus } from '../../libs/graphql/schema.generated';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_ORGANIZATIONS } from '../../apollo/admin/query';
import { SUSPEND_ORGANIZATION, ACTIVATE_ORGANIZATION } from '../../apollo/admin/mutation';
import { DemoBadge } from '../../libs/components/admin/Badges';
import { tr, dateLocale, msg } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';

function isBuyerOrgType(t: string | undefined) {
  return t === 'BUYER';
}

function isProviderOrgType(t: string | undefined) {
  return t === 'SERVICE_PROVIDER' || t === 'PROVIDER';
}

function formatOrgActivity(org: {
  organizationType?: string;
  requestCount?: number | null;
  quoteCount?: number | null;
  orderCount?: number | null;
  memberCount?: number | null;
}) {
  const members = Number(org.memberCount) || 0;
  const counted = (n: number, one: string, many: string) => tr(n === 1 ? one : many, { n });
  const membersText = counted(members, msg('{n} member'), msg('{n} members'));
  const r = Number(org.requestCount) || 0;
  const q = Number(org.quoteCount) || 0;
  const o = Number(org.orderCount) || 0;
  const requests = counted(r, msg('{n} service request'), msg('{n} service requests'));
  const quotes = counted(q, msg('{n} quote'), msg('{n} quotes'));
  const orders = counted(o, msg('{n} order'), msg('{n} orders'));
  if (isBuyerOrgType(org.organizationType)) return [requests, orders, membersText].join(' · ');
  if (isProviderOrgType(org.organizationType)) return [quotes, orders, membersText].join(' · ');
  return [requests, quotes, orders, membersText].join(' · ');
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
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Organizations Management')} subtitle={tr('Review and manage buyer and provider organizations')} />

        {/* ── Scrollable Body ── */}
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
            {/* Filters */}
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

            {/* Organizations Table */}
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
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Organization Detail Modal */}
            {selectedOrg && (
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
            )}

            {/* Pagination */}
            {totalOrgs > limit && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-slate-600">{tr('Showing {value} to {Math} of {totalOrgs} organizations', { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalOrgs), totalOrgs: totalOrgs })}</p>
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
      </div>
    </div>
  );
}
