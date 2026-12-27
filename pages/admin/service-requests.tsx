import { oneOf } from '../../libs/graphql/oneOf';
import { ServiceRequestStatus, HideableContent } from '../../libs/graphql/schema.generated';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_SERVICE_REQUESTS } from '../../apollo/admin/query';
import { CLOSE_SERVICE_REQUEST, SET_CONTENT_HIDDEN } from '../../apollo/admin/mutation';
import { DemoBadge, HiddenBadge } from '../../libs/components/admin/Badges';
import { filterDateToIso, filterDateBounds, filterDateError } from '@/libs/utils/filterDate';
import { tr, dateLocale } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';

export default function AdminServiceRequestsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceRequestStatus>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const { data: requestsData, loading: requestsLoading, error: requestsError, refetch: refetchRequests } = useQuery(GET_ALL_SERVICE_REQUESTS, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(statusFilter !== 'all' && { reqStatus: statusFilter }),
          ...(searchTerm && { reqTitle: searchTerm }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(startDate) && { createdAtFrom: filterDateToIso(startDate) }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(endDate, true) && { createdAtTo: filterDateToIso(endDate, true) }),
          ...(dateRangeFilter === 'today' && {
            createdAtFrom: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
            createdAtTo: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
          }),
          ...(dateRangeFilter === 'week' && {
            createdAtFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          }),
          ...(dateRangeFilter === 'month' && {
            createdAtFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });

  const [closeRequest] = useMutation(CLOSE_SERVICE_REQUEST);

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

  const requests = requestsData?.getAllServiceRequests?.list || [];
  const totalRequests = requestsData?.getAllServiceRequests?.metaCounter?.[0]?.total || 0;

  const handleCloseRequest = async (requestId: string) => {
    if (!confirm(tr('Are you sure you want to close this service request?'))) return;
    try {
      await closeRequest({ variables: { requestId } });
      await refetchRequests();
      alert(tr('Service request closed successfully'));
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to close service request') }));
    }
  };

  const [setHidden] = useMutation(SET_CONTENT_HIDDEN);
  const handleHide = async (id: string, hidden: boolean) => {
    if (hidden && !confirm(tr('Hide this from other users? Nothing is deleted.'))) return;
    try {
      await setHidden({ variables: { type: HideableContent.REQUEST, id, hidden } });
      await refetchRequests();
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message }));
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
        <AdminHeader title={tr('Service Requests')} subtitle={tr('Manage and monitor all service requests')} />

        {/* ── Scrollable Body ── */}
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
            <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Search')}</label>
                    <div className="relative">
                      <span translate="no" className="absolute left-3 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400 text-lg">search</span>
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={tr('Search requests...')}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Status')}</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(oneOf(ServiceRequestStatus, e.target.value, 'all' as const))}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">{tr('All Status')}</option>
                      {Object.values(ServiceRequestStatus).map((s) => <option key={s} value={s}>{codeLabel('request', s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Date Range')}</label>
                    <select
                      value={dateRangeFilter}
                      onChange={(e) => setDateRangeFilter(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">{tr('All Time')}</option>
                      <option value="today">{tr('Today')}</option>
                      <option value="week">{tr('Last 7 Days')}</option>
                      <option value="month">{tr('Last 30 Days')}</option>
                      <option value="custom">{tr('Custom Range')}</option>
                    </select>
                  </div>
                </div>
                {dateRangeFilter === 'custom' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Start Date')}</label>
                      <input
                        type="date"
                        aria-label={tr('Start Date')}
                        min={filterDateBounds().min}
                        max={filterDateBounds().max}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {filterDateError(startDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(startDate)}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('End Date')}</label>
                      <input
                        type="date"
                        aria-label={tr('End Date')}
                        min={filterDateBounds().min}
                        max={filterDateBounds().max}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {filterDateError(endDate) && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{filterDateError(endDate)}</p>}
                    </div>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setDateRangeFilter('all');
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                  >
                    {tr('Reset All Filters')}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('ID')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Title')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Buyer Org')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Status')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Quotes')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Created')}</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {requestsLoading ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                          {tr('Loading service requests...')}
                        </td>
                      </tr>
                    ) : requestsError ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-red-500">{tr('Error loading service requests: {message}', { message: requestsError.message })}</td>
                      </tr>
                    ) : requests.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                          {tr('No service requests found')}
                        </td>
                      </tr>
                    ) : (
                      requests.map((req: any) => (
                      <tr key={req._id} className="hover:bg-slate-50">
                        <td className="px-6 py-4"><span className="text-sm font-mono text-slate-600">{req._id.slice(-8)}</span></td>
                        <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{req.reqTitle}</span></td>
                        <td className="px-6 py-4"><span className="text-sm text-slate-600">{req.reqBuyerOrgData?.organizationName}</span></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              req.reqStatus === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                              req.reqStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                              'bg-slate-100 text-slate-700'
                            }`}>{codeLabel('request', req.reqStatus)}</span>
                            <HiddenBadge show={req.isHidden} />
                            <DemoBadge show={req.isDemo} />
                          </div>
                        </td>
                        <td className="px-6 py-4"><span className="text-sm text-slate-600">{req.reqTotalQuotes || 0}</span></td>
                        <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(req.createdAt)}</span></td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => setSelectedRequest(req)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                              <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
                            </button>
                            {req.reqStatus !== 'CLOSED' && (
                              <button onClick={() => handleCloseRequest(req._id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg" title={tr('Close Request')}>
                                <span translate="no" className="notranslate material-symbols-outlined text-lg">lock</span>
                              </button>
                            )}
                            <button onClick={() => handleHide(req._id, !req.isHidden)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title={req.isHidden ? tr('Unhide') : tr('Hide')}>
                              <span translate="no" className="notranslate material-symbols-outlined text-lg">{req.isHidden ? 'visibility_off' : 'hide_source'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedRequest && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900">{tr('Request Details')}</h3>
                    <button onClick={() => setSelectedRequest(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                      <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div><label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Title')}</label><p className="text-sm text-slate-900">{selectedRequest.reqTitle}</p></div>
                    <div><label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Buyer Organization')}</label><p className="text-sm text-slate-900">{selectedRequest.reqBuyerOrgData?.organizationName}</p></div>
                    <div><label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Status')}</label>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedRequest.reqStatus === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                        selectedRequest.reqStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>{codeLabel('request', selectedRequest.reqStatus)}</span>
                    </div>
                    <div><label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Quotes Received')}</label><p className="text-sm text-slate-900">{selectedRequest.reqTotalQuotes || 0}</p></div>
                  </div>
                  <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
                    <button onClick={() => setSelectedRequest(null)} className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold">{tr('Close')}</button>
                    {selectedRequest && selectedRequest.reqStatus !== 'CLOSED' && (
                      <button onClick={() => handleCloseRequest(selectedRequest._id)} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold">{tr('Close Request')}</button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Pagination */}
            {totalRequests > limit && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-slate-600">{tr('Showing {value} to {Math} of {totalRequests} requests', { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalRequests), totalRequests: totalRequests })}</p>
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
                    disabled={page * limit >= totalRequests}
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
