/** Admin list of all requests, with close and hide. */
import { ServiceRequestStatus, HideableContent } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_SERVICE_REQUESTS } from '../../apollo/admin/query';
import { CLOSE_SERVICE_REQUEST, SET_CONTENT_HIDDEN } from '../../apollo/admin/mutation';
import { filterDateToIso } from '@/libs/utils/filterDate';
import { tr, plural, msg } from '../../libs/i18n';
import { codeLabel } from '../../libs/i18n/labels';
import { RequestsTable } from '../../libs/components/admin/service-requests/RequestsTable';
import { RequestFilters } from '../../libs/components/admin/service-requests/RequestFilters';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

function RequestDetailsPanel({ selectedRequest, setSelectedRequest, handleCloseRequest }: Record<'selectedRequest' | 'setSelectedRequest' | 'handleCloseRequest', any>) {
  return (
    selectedRequest && (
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
    )
  );
}

type AdminRequestsBodyProps = Record<'statusFilter' | 'setStatusFilter' | 'requestsError' | 'requests' | 'setSelectedRequest' | 'handleCloseRequest' | 'handleHide' | 'selectedRequest' | 'totalRequests', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>>; startDate: string; setStartDate: React.Dispatch<React.SetStateAction<string>>; endDate: string; setEndDate: React.Dispatch<React.SetStateAction<string>>; requestsLoading: boolean; limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>> };

function AdminRequestsBody({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, startDate, setStartDate, endDate, setEndDate, requestsLoading, requestsError, requests, setSelectedRequest, handleCloseRequest, handleHide, selectedRequest, totalRequests, limit, page, setPage }: AdminRequestsBodyProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
      <RequestFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateRangeFilter={dateRangeFilter}
        setDateRangeFilter={setDateRangeFilter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
      />

      <RequestsTable
        requestsLoading={requestsLoading}
        requestsError={requestsError}
        requests={requests}
        formatDate={formatDate}
        setSelectedRequest={setSelectedRequest}
        handleCloseRequest={handleCloseRequest}
        handleHide={handleHide}
      />

      <RequestDetailsPanel selectedRequest={selectedRequest} setSelectedRequest={setSelectedRequest} handleCloseRequest={handleCloseRequest} />

      {/* Pagination */}
      {totalRequests > limit && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-600">{plural(totalRequests, msg('Showing {value} to {Math} of {n} request'), msg('Showing {value} to {Math} of {n} requests'), { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalRequests) })}</p>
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
  );
}

type UseAdminRequestsArgs = Record<'statusFilter' | 'router' | 'currentUser', any>
  & { mounted: boolean; searchTerm: string; dateRangeFilter: string; startDate: string; endDate: string; setMounted: React.Dispatch<React.SetStateAction<boolean>> };

function useAdminRequests({ mounted, statusFilter, searchTerm, dateRangeFilter, startDate, endDate, router, currentUser, setMounted }: UseAdminRequestsArgs) {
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

  useAdminPageGuard(router, currentUser, setMounted);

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

  return { setHidden, refetchRequests, requestsLoading, requestsError, requests, handleCloseRequest, totalRequests, limit, page, setPage };
}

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
  const { setHidden, refetchRequests, requestsLoading, requestsError, requests, handleCloseRequest, totalRequests, limit, page, setPage } = useAdminRequests({ mounted, statusFilter, searchTerm, dateRangeFilter, startDate, endDate, router, currentUser, setMounted });
  const handleHide = async (id: string, hidden: boolean) => {
    if (hidden && !confirm(tr('Hide this from other users? Nothing is deleted.'))) return;
    try {
      await setHidden({ variables: { type: HideableContent.REQUEST, id, hidden } });
      await refetchRequests();
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message }));
    }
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
          <AdminRequestsBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} requestsLoading={requestsLoading} requestsError={requestsError} requests={requests} setSelectedRequest={setSelectedRequest} handleCloseRequest={handleCloseRequest} handleHide={handleHide} selectedRequest={selectedRequest} totalRequests={totalRequests} limit={limit} page={page} setPage={setPage} />
        </main>
      </div>
    </div>
  );
}
