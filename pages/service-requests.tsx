/** The buyer's requests: list, quotes, accept or reject, edit, cancel and progress. */
import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useApolloClient } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { NotificationToast } from '../libs/components/common/NotificationToast';
import { GET_QUOTES_BY_REQUEST } from '../apollo/user/query';
import { BuyerQuotesModal } from '../libs/components/service-requests/BuyerQuotesModal';
import { EditServiceRequestModal } from '../libs/components/service-requests/EditServiceRequestModal';
import { RequestDetailsModal } from '../libs/components/service-requests/RequestDetailsModal';
import { ViewProgressModal } from '../libs/components/service-requests/ViewProgressModal';
import { useRequestFilters } from '../libs/components/service-requests/useRequestFilters';
import { useBuyerRequests } from '../libs/components/service-requests/useBuyerRequests';
import { useRequestDeepLinks } from '../libs/components/service-requests/useRequestDeepLinks';
import { useRequestQuotes } from '../libs/components/service-requests/useRequestQuotes';
import { useQuoteDecisions } from '../libs/components/service-requests/useQuoteDecisions';
import { useRequestUpdates } from '../libs/components/service-requests/useRequestUpdates';
import { requestActions } from '../libs/components/service-requests/requestActions';

/* ═══════════════════════════════════════════════════════════
   Page
   ═══════════════════════════════════════════════════════════ */
import { saveRequestEdit } from '../libs/components/service-requests/saveRequestEdit';
import { RequestList } from '../libs/components/service-requests/RequestList';
import { RequestsHeader } from '../libs/components/service-requests/RequestsHeader';

type EditRequestModalSlotProps = Pick<ReturnType<typeof useRequestFilters>, 'isEditModalOpen' | 'editingRequest' | 'setIsEditModalOpen' | 'setEditingRequest'>
  & Pick<ReturnType<typeof useRequestUpdates>, 'updateServiceRequest' | 'isUpdating'>;

function EditRequestModalSlot({ isEditModalOpen, editingRequest, setIsEditModalOpen, setEditingRequest, updateServiceRequest, isUpdating }: EditRequestModalSlotProps) {
  return (
    isEditModalOpen && editingRequest && (
      <EditServiceRequestModal
        request={editingRequest}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingRequest(null);
        }}
        onSave={(formData) => saveRequestEdit(formData, editingRequest, updateServiceRequest)}
        isSaving={isUpdating}
      />
    )
  );
}

function ServiceRequestsHeading({ notificationToast, setNotificationToast }: Pick<ReturnType<typeof useRequestFilters>, 'notificationToast' | 'setNotificationToast'>) {
  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
      <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="h-16 bg-white border-b" />
        <main className="flex-1 overflow-y-auto"         />
      </div>
    
    {/* Notification Toast */}
    <NotificationToast
      isOpen={notificationToast.isOpen}
      onClose={() => setNotificationToast({ ...notificationToast, isOpen: false })}
      type={notificationToast.type}
      title={notificationToast.title}
      message={notificationToast.message}
      duration={5000}
    />
    </div>
  );
}

type ServiceRequestsBodyProps = Pick<ReturnType<typeof useBuyerRequests>, 'loading' | 'error' | 'serviceRequests'>
  & Pick<ReturnType<typeof useRequestQuotes>, 'metaCounter'>
  & Pick<ReturnType<typeof useRequestFilters>, 'searchQuery' | 'setSearchQuery' | 'statusFilter' | 'setStatusFilter' | 'sortBy' | 'setSortBy' | 'setSelectedRequest' | 'setIsModalOpen'>
  & Pick<ReturnType<typeof requestActions>, 'messageProvider' | 'handlePrimaryAction'>
  & Pick<ReturnType<typeof useRequestUpdates>, 'isUpdatingStatus'>
  & { router: any };

function ServiceRequestsBody({ loading, metaCounter, searchQuery, setSearchQuery, statusFilter, setStatusFilter, sortBy, setSortBy, error, serviceRequests, router, setSelectedRequest, setIsModalOpen, messageProvider, handlePrimaryAction, isUpdatingStatus }: ServiceRequestsBodyProps) {
  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      {/* ── Header ── */}
      <RequestsHeader
        loading={loading}
        metaCounter={metaCounter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* ── Scrollable body ── */}
      <RequestList
        metaCounter={metaCounter}
        loading={loading}
        error={error}
        serviceRequests={serviceRequests}
        router={router}
        setSelectedRequest={setSelectedRequest}
        setIsModalOpen={setIsModalOpen}
        messageProvider={messageProvider}
        handlePrimaryAction={handlePrimaryAction}
        isUpdatingStatus={isUpdatingStatus}
      />
    </div>
  );
}

type QuotesModalSlotProps = Pick<ReturnType<typeof useRequestFilters>, 'isQuotesOpen' | 'quotesForRequest' | 'setIsQuotesOpen' | 'setQuotesForRequest'>
  & Pick<ReturnType<typeof useQuoteDecisions>, 'acceptQuote' | 'rejectQuote' | 'isAcceptingQuote' | 'isRejectingQuote'>
  & Record<'quotesData' | 'refetchQuotes', any>
  & { quotesLoading: boolean };

function QuotesModalSlot({ isQuotesOpen, quotesForRequest, setIsQuotesOpen, setQuotesForRequest, quotesData, quotesLoading, acceptQuote, refetchQuotes, rejectQuote, isAcceptingQuote, isRejectingQuote }: QuotesModalSlotProps) {
  return (
    isQuotesOpen && quotesForRequest && (
      <BuyerQuotesModal
        open={isQuotesOpen}
        onClose={() => {
          setIsQuotesOpen(false);
          setQuotesForRequest(null);
        }}
        request={quotesForRequest}
        quotes={quotesData?.getQuotesByRequest || []}
        loading={quotesLoading}
        onAcceptQuote={async (quoteId) => {
          try {
            await acceptQuote({ variables: { quoteId } });
            if (refetchQuotes) await refetchQuotes();
          } catch (error) {
            // Error handled in mutation onError
          }
        }}
        onRejectQuote={async (quoteId) => {
          try {
            await rejectQuote({ variables: { quoteId } });
            if (refetchQuotes) await refetchQuotes();
          } catch (error) {
            // Error handled in mutation onError
          }
        }}
        refetchQuotes={refetchQuotes}
        isAccepting={isAcceptingQuote}
        isRejecting={isRejectingQuote}
      />
    )
  );
}

export default function ServiceRequestsPage() {
  const router = useRouter();
  const client = useApolloClient();
  const currentUser = useReactiveVar(userVar);
  const {
    statusFilter, debouncedSearch, sortBy, setStatusFilter, setQuotesForRequest, setIsQuotesOpen, isQuotesOpen,
    quotesForRequest, isProgressModalOpen, progressRequest, isModalOpen, selectedRequest, setNotificationToast,
    setIsEditModalOpen, setEditingRequest, setMounted, setIsModalOpen, setProgressRequest, setIsProgressModalOpen,
    setSelectedRequest, mounted, notificationToast, searchQuery, setSearchQuery, setSortBy, isEditModalOpen,
    editingRequest,
  } = useRequestFilters();

  const { serviceRequests, orgData, data, loading, error } = useBuyerRequests({ statusFilter, debouncedSearch, sortBy, router, setStatusFilter });

  const { quotesRequestId } = useRequestDeepLinks({ router, serviceRequests, setQuotesForRequest, setIsQuotesOpen, isQuotesOpen, quotesForRequest, isProgressModalOpen, progressRequest, isModalOpen, selectedRequest });
  const shouldFetchQuotes = isQuotesOpen && !!quotesRequestId && quotesRequestId.length > 0;
  const { data: quotesData, loading: quotesLoading, refetch: refetchQuotes } = useQuery(GET_QUOTES_BY_REQUEST, {
    variables: { requestId: quotesRequestId || '' },
    skip: !shouldFetchQuotes,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const { metaCounter, progressQuotesLoading, buyerOrganization, acceptedQuote } = useRequestQuotes({ progressRequest, isProgressModalOpen, orgData, data });

  const { acceptQuote, rejectQuote, isAcceptingQuote, isRejectingQuote } = useQuoteDecisions({ statusFilter, debouncedSearch, sortBy, isQuotesOpen, quotesForRequest, setNotificationToast });

  const { updateServiceRequestStatus, isUpdatingStatus, updateServiceRequest, isUpdating } = useRequestUpdates({ statusFilter, debouncedSearch, sortBy, setIsEditModalOpen, setEditingRequest });

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login?reason=login');
    else if (getTokenRole() === 'PROVIDER') router.replace('/provider/jobs'); // buyer pages only
  }, [router]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isModalOpen]);

  const { messageProvider, handlePrimaryAction, handleCancelRequest } = requestActions({ updateServiceRequestStatus, setIsModalOpen, client, setQuotesForRequest, setIsQuotesOpen, setProgressRequest, setIsProgressModalOpen, router, setSelectedRequest });

  /* SSR skeleton */
  if (!mounted) {
    return (
      <ServiceRequestsHeading notificationToast={notificationToast} setNotificationToast={setNotificationToast} />
    );
  }
  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <ServiceRequestsBody loading={loading} metaCounter={metaCounter} searchQuery={searchQuery} setSearchQuery={setSearchQuery} statusFilter={statusFilter} setStatusFilter={setStatusFilter} sortBy={sortBy} setSortBy={setSortBy} error={error} serviceRequests={serviceRequests} router={router} setSelectedRequest={setSelectedRequest} setIsModalOpen={setIsModalOpen} messageProvider={messageProvider} handlePrimaryAction={handlePrimaryAction} isUpdatingStatus={isUpdatingStatus} />

      {/* ── View Progress Modal ── */}
      {isProgressModalOpen && progressRequest && (
        <ViewProgressModal
          setIsProgressModalOpen={setIsProgressModalOpen}
          progressRequest={progressRequest}
          progressQuotesLoading={progressQuotesLoading}
          buyerOrganization={buyerOrganization}
          acceptedQuote={acceptedQuote}
          setSelectedRequest={setSelectedRequest}
          setIsModalOpen={setIsModalOpen}
        />
      )}

      {/* ── Service Request Details Modal ── */}
      {isModalOpen && selectedRequest && (
        <RequestDetailsModal
          setIsModalOpen={setIsModalOpen}
          selectedRequest={selectedRequest}
          setEditingRequest={setEditingRequest}
          setIsEditModalOpen={setIsEditModalOpen}
          handleCancelRequest={handleCancelRequest}
          isUpdatingStatus={isUpdatingStatus}
          handlePrimaryAction={handlePrimaryAction}
        />
      )}

      {/* ── Premium Edit Modal ── */}
      <EditRequestModalSlot isEditModalOpen={isEditModalOpen} editingRequest={editingRequest} setIsEditModalOpen={setIsEditModalOpen} setEditingRequest={setEditingRequest} updateServiceRequest={updateServiceRequest} isUpdating={isUpdating} />

      {/* ── Premium Buyer Quotes Modal ── */}
      <QuotesModalSlot isQuotesOpen={isQuotesOpen} quotesForRequest={quotesForRequest} setIsQuotesOpen={setIsQuotesOpen} setQuotesForRequest={setQuotesForRequest} quotesData={quotesData} quotesLoading={quotesLoading} acceptQuote={acceptQuote} refetchQuotes={refetchQuotes} rejectQuote={rejectQuote} isAcceptingQuote={isAcceptingQuote} isRejectingQuote={isRejectingQuote} />
    </div>
  );
}

