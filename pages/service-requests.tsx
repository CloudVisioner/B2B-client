import NumericInput from '../libs/components/common/NumericInput';
import React, { useState, useEffect } from 'react';
import { deadlineBounds, deadlineError } from '../libs/utils/deadline';
import { CATEGORIES, categoryLabel, subCategoryLabel, subOptions } from '../libs/categories';
import { Category, SubCategory, ServiceRequestStatus, SortOrder, Urgency, ServiceRequestUpdate, BuyerServiceRequestFilterInput } from '../libs/graphql/schema.generated';
import { oneOf } from '../libs/graphql/oneOf';
import { showToast, toastError } from '../libs/utils/toast';
import { friendlyError } from '../libs/utils/friendlyError';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation, useApolloClient } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { NotificationToast } from '../libs/components/common/NotificationToast';
import { GET_BUYER_SERVICE_REQUESTS, GET_QUOTES_BY_REQUEST, GET_QUOTE_BY_ID, GET_BUYER_ORGANIZATION } from '../apollo/user/query';
import { UPDATE_SERVICE_REQUEST, UPDATE_SERVICE_REQUEST_STATUS, ACCEPT_QUOTE, REJECT_QUOTE } from '../apollo/user/mutation';
import { openChat } from '../libs/utils/openChat';
import { HiddenBadge } from '../libs/components/admin/Badges';
import { tr, dateLocale, currency, msg } from '../libs/i18n';
import { codeLabel } from '../libs/i18n/labels';
import { Header } from '../libs/components/dashboard/Header';
import { useDemoFocus } from '../libs/utils/demoFocus';

/* ─── Service Request Interface ─── */
/* ✅ Using correct field names from backend */
interface ServiceRequest {
  _id: string;
  reqTitle: string;
  reqDescription: string;
  reqStatus: string;
  reqBudgetRange: string;
  reqDeadline: string;
  reqUrgency: string;
  reqTotalQuotes?: number;
  reqNewQuotesCount?: number;
  reqTotalLikes?: number;
  reqTotalViews?: number;
  reqCategory?: string;
  reqSubCategory?: string;
  reqSkillsNeeded?: string[];
  reqAttachments?: string[];
  reqBuyerOrgId?: string;
  reqCreatedByUserId?: string;
  createdAt: string;
  updatedAt: string;
  // Note: GET_BUYER_SERVICE_REQUESTS may not include buyerOrgData, but interface is ready if backend adds it
  reqBuyerOrgData?: {
    _id: string;
    organizationName?: string;
    organizationIndustry?: string;
    organizationCountry?: string;
    organizationDescription?: string;
    organizationImage?: string;
    organizationContactEmail?: string;
    organizationType?: string;
    organizationStatus?: string;
  };
  reqCreatedByUserData?: {
    _id: string;
    userNick?: string;
    userEmail?: string;
  };
}

/* ─── Status badge helper ─── */
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    ACTIVE: 'bg-blue-50 text-blue-700 border-blue-100',
    COMPLETED: 'bg-purple-50 text-purple-700 border-purple-100',
    CLOSED: 'bg-slate-100 text-slate-500 border-slate-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-100',
  };
  const labels: Record<string, string> = {
    DRAFT: tr('Draft'),
    OPEN: tr('Open'),
    ACTIVE: tr('Active'),
    COMPLETED: tr('Completed'),
    CLOSED: tr('Closed'),
    CANCELLED: tr('Cancelled'),
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border uppercase ${styles[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {labels[status] || status}
    </span>
  );
}

/* ─── Action button helper ─── */
function actionLabel(status: string) {
  switch (status) {
    case 'OPEN':
      return tr('View Quotes');
    case 'ACTIVE':
      return tr('View Progress');
    case 'DRAFT':
      return tr('Publish Request');
    case 'COMPLETED':
      return tr('Review');
    default:
      return tr('View Details');
  }
}
function actionIcon(status: string) {
  if (status === 'DRAFT') return 'send';
  if (status === 'ACTIVE') return 'trending_up';
  return '';
}

/* ─── Format date helper ─── */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ─── Category label (codes and labels live in libs/categories.ts) ─── */
function mapCategory(category?: string): string {
  return category ? tr(categoryLabel(category)) : tr('Uncategorized');
}

/** The amount shown in the edit form: the first number of "$3,000" or "$3,000 - $5,000". */
function firstAmount(budget?: string): string {
  return (budget?.match(/\d[\d,]*/)?.[0] ?? '').replace(/,/g, '');
}

/* ─── Suggested skills in the edit form ─── */
const CATEGORY_SKILLS: Record<Category, string[]> = {
  [Category.IT_AND_SOFTWARE]: ['React', 'Python', 'Node.js', 'AWS', 'TypeScript', 'Docker', 'SQL', 'REST API'],
  [Category.BUSINESS_SERVICES]: [msg('Business Analysis'), msg('Financial Modeling'), msg('Strategic Planning'), msg('Budgeting'), msg('Compliance'), msg('Project Management'), msg('Market Research'), msg('Contract Drafting')],
  [Category.MARKETING_AND_SALES]: ['SEO', 'Google Ads', msg('Content Strategy'), msg('Copywriting'), msg('Social Media'), msg('Email Marketing'), 'Google Analytics', msg('Lead Generation')],
  [Category.DESIGN_AND_CREATIVE]: ['Figma', 'Photoshop', 'Illustrator', 'UI/UX Design', msg('Prototyping'), msg('Logo Design'), 'After Effects', msg('Brand Guidelines')],
};

/* ═══════════════════════════════════════════════════════════
   Page
   ═══════════════════════════════════════════════════════════ */
export default function ServiceRequestsPage() {
  const router = useRouter();
  const client = useApolloClient();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isQuotesOpen, setIsQuotesOpen] = useState(false);
  const [quotesForRequest, setQuotesForRequest] = useState<ServiceRequest | null>(null);
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(null);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [progressRequest, setProgressRequest] = useState<ServiceRequest | null>(null);
  const [notificationToast, setNotificationToast] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
  });

  // Debounce search to avoid firing a query on every keystroke
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(id);
  }, [searchQuery]);

  // Fetch service requests from backend
  // Apollo auto-refetches when variables change, so no manual refetch effect needed
  const { data, loading, error } = useQuery(GET_BUYER_SERVICE_REQUESTS, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    variables: {
      input: {
        status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
        search: debouncedSearch || undefined,
        sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
        sortOrder: SortOrder.desc,
        page: 1,
        limit: 50,
      },
    },
  });

  const serviceRequests = data?.getBuyerServiceRequests?.list || [];
  
  // Fetch buyer organization
  const { data: orgData } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-first',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  // Dashboard cards link here with ?status=open (or active, completed, ...)
  useEffect(() => {
    const st = router.query.status;
    if (router.isReady && typeof st === 'string' && ['draft', 'open', 'active', 'completed', 'closed', 'cancelled'].includes(st.toLowerCase())) {
      setStatusFilter(st.toLowerCase());
    }
  }, [router.isReady, router.query.status]);

  // Handle quoteId from URL (from notification click)
  const quoteIdFromUrl = router.query.quoteId as string | undefined;
  
  // Fetch quote by ID to get requestId when quoteId is in URL
  const { data: quoteData, error: quoteError } = useQuery(GET_QUOTE_BY_ID, {
    variables: { quoteId: quoteIdFromUrl || '' },
    skip: !quoteIdFromUrl || !isLoggedIn() || quoteIdFromUrl.length !== 24,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all',
  });

  // Effect to handle quoteId from URL and open quotes modal
  useEffect(() => {
    if (quoteIdFromUrl && quoteData?.getQuoteById && serviceRequests.length > 0) {
      const requestId = quoteData.getQuoteById.quoteServiceReqId;
      if (requestId) {
        // Find the request in the list and open quotes modal
        const request = serviceRequests.find((r: ServiceRequest) => r._id === requestId);
        if (request) {
          setQuotesForRequest(request);
          setIsQuotesOpen(true);
          // Clear the query parameter
          router.replace('/service-requests', undefined, { shallow: true });
        }
      }
    }
  }, [quoteIdFromUrl, quoteData, serviceRequests, router]);
  
  const openOne = isQuotesOpen ? quotesForRequest : isProgressModalOpen ? progressRequest : isModalOpen ? selectedRequest : null;
  // the list is newer than the object the window was opened with (accepting a quote changes the status)
  useDemoFocus(openOne && (serviceRequests.find((r: ServiceRequest) => r._id === openOne._id) || openOne));

  // "Switch side" in the demo arrives with ?requestId=
  useEffect(() => {
    const wanted = router.query.requestId;
    const request = typeof wanted === 'string' ? serviceRequests.find((r: ServiceRequest) => r._id === wanted) : undefined;
    if (!request) return;
    setQuotesForRequest(request);
    setIsQuotesOpen(true);
    router.replace('/service-requests', undefined, { shallow: true });
  }, [router.query.requestId, serviceRequests, router]);

  // Fetch quotes for selected request
  const quotesRequestId = quotesForRequest?._id;
  const shouldFetchQuotes = isQuotesOpen && !!quotesRequestId && quotesRequestId.length > 0;
  const {
    data: quotesData,
    loading: quotesLoading,
    refetch: refetchQuotes,
  } = useQuery(GET_QUOTES_BY_REQUEST, {
    variables: { requestId: quotesRequestId || '' },
    skip: !shouldFetchQuotes,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  // Fetch quotes for progress request (to get accepted quote)
  const progressRequestId = progressRequest?._id;
  const shouldFetchProgressQuotes = isProgressModalOpen && !!progressRequestId && progressRequestId.length > 0;
  const {
    data: progressQuotesData,
    loading: progressQuotesLoading,
  } = useQuery(GET_QUOTES_BY_REQUEST, {
    variables: { requestId: progressRequestId || '' },
    skip: !shouldFetchProgressQuotes,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const acceptedQuote = progressQuotesData?.getQuotesByRequest?.find((q: any) => q.quoteStatus === 'ACCEPTED');
  const buyerOrganization = orgData?.getBuyerOrganization;

  const metaCounter = data?.getBuyerServiceRequests?.metaCounter || {
    total: 0,
    open: 0,
    inProgress: 0,
    completed: 0,
    closed: 0,
    draft: 0,
    cancelled: 0,
  };

  // Accept/Reject Quote mutations
  const [acceptQuote, { loading: isAcceptingQuote }] = useMutation(ACCEPT_QUOTE, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: () => {
      const queries: any[] = [
        {
          query: GET_BUYER_SERVICE_REQUESTS,
          variables: {
            input: {
              status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
              search: debouncedSearch || undefined,
              sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
              sortOrder: SortOrder.desc,
              page: 1,
              limit: 50,
            },
          },
        },
      ];
      if (isQuotesOpen && quotesForRequest?._id) {
        queries.push({
          query: GET_QUOTES_BY_REQUEST,
          variables: { requestId: quotesForRequest._id },
        });
      }
      return queries;
    },
    awaitRefetchQueries: true,
    onCompleted: () => {
      // Success message could go here
    },
    onError: (error) => {
      toastError(error, tr('We could not accept this quote. Please try again.'));
    },
  });

  const [rejectQuote, { loading: isRejectingQuote }] = useMutation(REJECT_QUOTE, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: () => {
      const queries: any[] = [
        {
          query: GET_BUYER_SERVICE_REQUESTS,
          variables: {
            input: {
              status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
              search: debouncedSearch || undefined,
              sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
              sortOrder: SortOrder.desc,
              page: 1,
              limit: 50,
            },
          },
        },
      ];
      if (isQuotesOpen && quotesForRequest?._id) {
        queries.push({
          query: GET_QUOTES_BY_REQUEST,
          variables: { requestId: quotesForRequest._id },
        });
      }
      return queries;
    },
    awaitRefetchQueries: true,
    onError: (error) => {
      setNotificationToast({
        isOpen: true,
        type: 'error',
        title: tr('Quote Rejection Failed'),
        message: error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to reject quote. Please try again.'),
      });
    },
    onCompleted: () => {
      setNotificationToast({
        isOpen: true,
        type: 'success',
        title: tr('Quote Rejected'),
        message: tr('The quote has been successfully rejected.'),
      });
    },
  });

  // Update mutation
  const [updateServiceRequest, { loading: isUpdating }] = useMutation(UPDATE_SERVICE_REQUEST, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_BUYER_SERVICE_REQUESTS,
        variables: {
          input: {
            status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
            search: debouncedSearch || undefined,
            sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
            sortOrder: SortOrder.desc,
            page: 1,
            limit: 50,
          },
        },
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setIsEditModalOpen(false);
      setEditingRequest(null);
    },
    onError: (error) => {
      toastError(error, tr('We could not save your changes. Please try again.'));
    },
  });

  // Dedicated status mutation for actions like publishing a draft
  const [updateServiceRequestStatus, { loading: isUpdatingStatus }] = useMutation(UPDATE_SERVICE_REQUEST_STATUS, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_BUYER_SERVICE_REQUESTS,
        variables: {
          input: {
            status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
            search: debouncedSearch || undefined,
            sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
            sortOrder: SortOrder.desc,
            page: 1,
            limit: 50,
          },
        },
      },
    ],
    awaitRefetchQueries: true,
    onError: (error) => {
      console.error('Error updating service request status:', error);
      toastError(error, tr('We could not update this request. Please try again.'));
    },
  });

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

  /** HANDLERS **/

  const handleCancelRequest = async (req: ServiceRequest) => {
    if (!window.confirm(tr('Cancel this request? Providers can no longer quote on it, and waiting quotes are rejected.'))) return;
    try {
      await updateServiceRequestStatus({ variables: { requestId: req._id, status: ServiceRequestStatus.CANCELLED } });
      setIsModalOpen(false);
    } catch (error: any) {
      toastError(error, tr('We could not cancel this request. Please try again.'));
    }
  };

  /** The chat of an active or finished request is the one of its accepted quote. */
  const messageProvider = async (requestId: string) => {
    try {
      const { data } = await client.query({ query: GET_QUOTES_BY_REQUEST, variables: { requestId }, fetchPolicy: 'network-only', context: { headers: getHeaders() } });
      const accepted = data?.getQuotesByRequest?.find((q: any) => q.quoteStatus === 'ACCEPTED');
      if (accepted) openChat(accepted._id);
      else showToast(tr('There is no accepted quote on this request.'), 'info');
    } catch (error: any) {
      toastError(error, tr('We could not open the messages.'));
    }
  };

  const handlePrimaryAction = async (req: ServiceRequest) => {
    // DRAFT → publish immediately to OPEN
    if (req.reqStatus === 'DRAFT') {
      try {
        const result = await updateServiceRequestStatus({
          variables: {
            requestId: req._id,
            status: ServiceRequestStatus.OPEN,
          },
        });
        // Success - the refetchQueries will update the list automatically
        console.log('Request published successfully:', result);
      } catch (error: any) {
        // Show error to user
        toastError(error, tr('We could not publish this request. Please try again.'));
      }
      return;
    }

    // OPEN → view quotes
    if (req.reqStatus === 'OPEN') {
      setQuotesForRequest(req);
      setIsQuotesOpen(true);
      return;
    }

    // ACTIVE → view progress
    if (req.reqStatus === 'ACTIVE') {
      setProgressRequest(req);
      setIsProgressModalOpen(true);
      return;
    }

    // COMPLETED → review: the review form is on the hired provider's profile
    if (req.reqStatus === 'COMPLETED') {
      const result = await client
        .query({ query: GET_QUOTES_BY_REQUEST, variables: { requestId: req._id }, fetchPolicy: 'network-only', context: { headers: getHeaders() } })
        .catch(() => null);
      const hired = result?.data?.getQuotesByRequest?.find((q: any) => q.quoteStatus === 'ACCEPTED')?.quoteProviderOrgData?._id;
      if (hired) return void router.push(`/provider/${hired}`);
    }

    // Other statuses → open details
    setSelectedRequest(req);
    setIsModalOpen(true);
  };

  /* SSR skeleton */
  if (!mounted) {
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
  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <div className="bg-white border-b border-slate-200 flex-shrink-0">
          <Header title={tr('My Service Requests')} subtitle={loading ? tr('Loading...') : tr('{total} Total Requests', { total: metaCounter.total })} />

          {/* Search & filters */}
          <div className="px-8 py-3 bg-white border-t border-slate-100 flex items-center gap-4">
            <div className="relative flex-1">
              <span translate="no" className="notranslate material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <input
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-[var(--primary)] focus:border-[var(--primary)] placeholder:text-slate-400"
                placeholder={tr('Search requests...')}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-[var(--primary)] focus:border-[var(--primary)] px-3 py-2.5 pr-10 min-w-[140px]"
              >
                <option value="all">{tr('All Statuses')}</option>
                <option value="draft">{tr('Draft')}</option>
                <option value="open">{tr('Open')}</option>
                <option value="active">{tr('Active')}</option>
                <option value="completed">{tr('Completed')}</option>
                <option value="closed">{tr('Closed')}</option>
                <option value="cancelled">{tr('Cancelled')}</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-[var(--primary)] focus:border-[var(--primary)] px-3 py-2.5 pr-10 min-w-[140px]"
              >
                <option value="newest">{tr('Newest First')}</option>
                <option value="budget">{tr('Budget High-Low')}</option>
                <option value="deadline">{tr('Deadline')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB] p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Summary row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: tr('Total Requests'), value: metaCounter.total || 0, sub: msg('Lifetime') },
                { label: tr('Open'), value: metaCounter.open || 0, sub: msg('Published'), subColor: 'text-emerald-600' },
                { label: tr('Active'), value: metaCounter.inProgress || 0, sub: msg('In Progress'), subColor: 'text-blue-600' },
                { label: tr('Completed'), value: metaCounter.completed || 0, sub: msg('Delivered'), subColor: 'text-purple-600' },
              ].map((card) => (
                <div key={card.label} className="p-5 bg-white border border-transparent rounded-xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{card.label}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900">{card.value}</span>
                    <span className={`text-sm font-semibold ${card.subColor || 'text-slate-500'}`}>{tr(card.sub)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Request cards */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-lg p-6 animate-pulse">
                    <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2 mb-6"></div>
                    <div className="grid grid-cols-3 gap-6">
                      <div className="h-16 bg-slate-100 rounded"></div>
                      <div className="h-16 bg-slate-100 rounded"></div>
                      <div className="h-16 bg-slate-100 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-white border border-red-200 rounded-lg p-6 text-center">
                <p className="text-red-600 font-bold">{tr('Error loading service requests')}</p>
                <p className="text-sm text-red-500 mt-2">{friendlyError(error, msg('your service requests'))}</p>
              </div>
            ) : serviceRequests.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
                <span translate="no" className="notranslate material-symbols-outlined text-6xl text-slate-300 mb-4">description</span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{tr('No Service Requests Yet')}</h3>
                <p className="text-sm text-slate-500 mb-6">{tr('Create your first service request to get started')}</p>
                <button
                  onClick={() => router.push('/post-job')}
                  className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2 mx-auto"
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-lg">add</span>
                  {tr('Post New Service Request')}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {serviceRequests.map((req: ServiceRequest) => {
                  const isOpen = req.reqStatus === 'OPEN';
                  const isDraft = req.reqStatus === 'DRAFT';
                  const isActive = req.reqStatus === 'ACTIVE';

                  return (
                    <div
                      key={req._id}
                      className="bg-white border border-slate-200 rounded-lg overflow-hidden card-hover transition-all duration-200"
                    >
                      {/* Card body */}
                      <div className="p-6">
                        {/* Title row */}
                        <div className="flex justify-between items-start mb-5">
                          <div>
                            <span className="text-[11px] font-mono font-bold text-slate-400 tracking-widest uppercase mb-1 block">
                              #{req._id.slice(-6).toUpperCase()}
                            </span>
                            <h3 className="text-lg font-bold text-slate-900 leading-tight">{req.reqTitle}</h3>
                          </div>
                          <StatusBadge status={req.reqStatus} />
                          <HiddenBadge show={(req as any).isHidden} />
                        </div>

                        {/* Meta grid */}
                        <div className="grid grid-cols-3 gap-6 mb-6">
                          <div className="flex items-center gap-2">
                            <span translate="no" className="notranslate material-symbols-outlined text-slate-400">payments</span>
                            <div>
                              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Budget')}</p>
                              <p className="font-bold text-slate-700 text-sm">{req.reqBudgetRange || tr('Not set')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span translate="no" className="notranslate material-symbols-outlined text-slate-400">calendar_month</span>
                            <div>
                              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Deadline')}</p>
                              <p className="font-bold text-slate-700 text-sm">{req.reqDeadline ? formatDate(req.reqDeadline) : tr('Not set')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span translate="no" className="notranslate material-symbols-outlined text-slate-400">sell</span>
                            <div>
                              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Category')}</p>
                              <p className="font-bold text-slate-700 text-sm">{req.reqCategory ? mapCategory(req.reqCategory) : tr('Uncategorized')}</p>
                            </div>
                          </div>
                        </div>

                        {/* Status-specific section */}
                        {isOpen && ((req.reqTotalQuotes != null && req.reqTotalQuotes > 0) || (req.reqNewQuotesCount != null && req.reqNewQuotesCount > 0)) && (
                          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-4">
                              {req.reqTotalQuotes != null && req.reqTotalQuotes > 0 && (
                                <p className="text-sm font-bold text-slate-700">{tr('{reqTotalQuotes} Quotes Received', { reqTotalQuotes: req.reqTotalQuotes })}</p>
                              )}
                              {(req.reqNewQuotesCount ?? 0) > 0 && (
                                <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{tr('+{reqNewQuotesCount} New', { reqNewQuotesCount: req.reqNewQuotesCount })}</span>
                              )}
                            </div>
                          </div>
                        )}

                        {isDraft && (
                          <div className="p-4 bg-slate-50 rounded-lg border border-dashed border-slate-300 flex items-center justify-center">
                            <p className="text-sm font-medium text-slate-500 italic">{tr('Review required before publishing to marketplace')}</p>
                          </div>
                        )}

                        {isActive && (
                          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm font-bold text-blue-700">{tr('Work in Progress')}</p>
                              <span className="text-xs font-bold text-blue-600">50%</span>
                            </div>
                            <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full" style={{ width: '50%' }}></div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card footer */}
                      <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between">
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setIsModalOpen(true);
                          }}
                          className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
                        >
                          {tr('View Details')}
                        </button>
                        {(req.reqStatus === 'ACTIVE' || req.reqStatus === 'COMPLETED') && (
                          <button type="button" onClick={() => messageProvider(req._id)} className="ml-auto mr-2 px-4 py-2 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
                            <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
                            {tr('Message')}
                          </button>
                        )}
                        <button 
                          onClick={() => handlePrimaryAction(req)}
                          disabled={isUpdatingStatus}
                          className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
                        >
                          {actionIcon(req.reqStatus) && (
                            <span translate="no" className="notranslate material-symbols-outlined text-sm">{actionIcon(req.reqStatus)}</span>
                          )}
                          {actionLabel(req.reqStatus)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination - Show only if there are requests */}
            {serviceRequests.length > 0 && (
              <div className="flex flex-col items-center gap-3 py-8">
                <p className="text-sm text-slate-400 font-medium">{tr('Displaying {count} of {total} Service Request{s}', { count: serviceRequests.length, total: metaCounter.total, s: metaCounter.total !== 1 ? 's' : '' })}</p>
              </div>
            )}

            {/* Management Footer */}
            <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-[var(--border)]">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
              <button
                onClick={() => router.push('/marketplace')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">groups</span>
                {tr('Browse Talent')}
              </button>
              <button
                onClick={() => router.push('/organizations')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
                {tr('Manage Organizations')}
              </button>
              <button
                onClick={() => router.push('/help-support')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
                {tr('Help & Support')}
              </button>
            </div>
            <div className="pb-8">
              <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
            </div>
          </div>
        </main>
      </div>

      {/* ── View Progress Modal ── */}
      {isProgressModalOpen && progressRequest && (
        <>
          <style jsx>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideUpFadeIn {
              from { 
                opacity: 0;
                transform: translateY(20px);
              }
              to { 
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes slideInLeft {
              from {
                opacity: 0;
                transform: translateX(-30px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
            @keyframes slideInRight {
              from {
                opacity: 0;
                transform: translateX(30px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
            @keyframes slideInUp {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .modal-backdrop {
              animation: fadeIn 0.3s ease-in;
            }
            .modal-content {
              animation: slideUpFadeIn 0.5s ease-out;
            }
            .animate-slide-left {
              animation: slideInLeft 0.7s ease-out;
            }
            .animate-slide-right {
              animation: slideInRight 0.7s ease-out;
            }
            .animate-slide-up {
              animation: slideInUp 0.7s ease-out;
            }
          `}</style>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] modal-backdrop"
            onClick={() => setIsProgressModalOpen(false)}
          />
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full my-8 modal-content">
              {/* Animated Header */}
              <div className="relative px-8 py-8 border-b border-slate-200 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
                  <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                </div>
                  <div className="relative flex items-start justify-between">
                  <div className="flex-1 animate-slide-left">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <span translate="no" className="notranslate material-symbols-outlined text-white text-2xl">trending_up</span>
                      </div>
                      <StatusBadge status={progressRequest.reqStatus} />
                    </div>
                    <h2 className="text-3xl font-black text-white mb-2">{progressRequest.reqTitle}</h2>
                    <p className="text-indigo-100 font-medium">{tr('Active Project Progress')}</p>
                  </div>
                  <button
                    onClick={() => setIsProgressModalOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm"
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-white text-2xl">close</span>
                  </button>
                </div>
              </div>

              {/* Modal Body with Animations */}
              <div className="p-8 space-y-6">
                {progressQuotesLoading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                  </div>
                ) : (
                  <>
                    {/* Company Request Info - Animated */}
                    <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg animate-slide-left" style={{ animationDelay: '0.1s' }}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
                          <span translate="no" className="notranslate material-symbols-outlined text-white">business</span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">{tr('Company Request Information')}</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Organization')}</p>
                            <p className="text-base font-bold text-slate-900">{buyerOrganization?.organizationName || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Industry')}</p>
                            <p className="text-base font-medium text-slate-700">{buyerOrganization?.organizationIndustry || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Category')}</p>
                            <p className="text-base font-medium text-slate-700">{mapCategory(progressRequest.reqCategory)}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Budget Range')}</p>
                            <p className="text-base font-bold text-indigo-600">{progressRequest.reqBudgetRange || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                      {progressRequest.reqDescription && (
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Description')}</p>
                          <p className="text-sm text-slate-700 leading-relaxed">{progressRequest.reqDescription}</p>
                        </div>
                      )}
                    </div>

                    {/* Quote Provider Info - Animated */}
                    {acceptedQuote && (
                      <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl border-2 border-emerald-200 p-6 shadow-lg animate-slide-right" style={{ animationDelay: '0.2s' }}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
                            <span translate="no" className="notranslate material-symbols-outlined text-white">storefront</span>
                          </div>
                          <h3 className="text-lg font-black text-slate-900">{tr('Accepted Quote Provider')}</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Provider Organization')}</p>
                              <p className="text-base font-bold text-slate-900">{acceptedQuote.quoteProviderOrgData?.organizationName || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Quote Amount')}</p>
                              <p className="text-2xl font-black text-emerald-600">{currency()}{acceptedQuote.quoteAmount?.toLocaleString() || '0'}</p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Status')}</p>
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                                <span translate="no" className="notranslate material-symbols-outlined text-sm mr-1">check_circle</span>
                                {tr('ACCEPTED')}
                              </span>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Valid Until')}</p>
                              <p className="text-base font-medium text-slate-700">
                                {acceptedQuote.quoteValidUntil ? formatDate(acceptedQuote.quoteValidUntil) : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        {acceptedQuote.quoteMessage && (
                          <div className="mt-4 pt-4 border-t border-emerald-200">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Provider Message')}</p>
                            <p className="text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">{acceptedQuote.quoteMessage}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Project Timeline - Animated */}
                    <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg animate-slide-up" style={{ animationDelay: '0.3s' }}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                          <span translate="no" className="notranslate material-symbols-outlined text-white">schedule</span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">{tr('Project Timeline')}</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span translate="no" className="notranslate material-symbols-outlined text-indigo-600">event</span>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Deadline')}</p>
                            <p className="text-base font-bold text-slate-900">{progressRequest.reqDeadline ? formatDate(progressRequest.reqDeadline) : 'N/A'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                            <span translate="no" className="notranslate material-symbols-outlined text-amber-600">priority_high</span>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Urgency')}</p>
                            <p className="text-base font-bold text-slate-900">{codeLabel('urgency', progressRequest.reqUrgency)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-8 py-6 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
                <button
                  onClick={() => setIsProgressModalOpen(false)}
                  className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-white transition-all shadow-sm"
                >
                  {tr('Close')}
                </button>
                <button
                  onClick={() => {
                    setIsProgressModalOpen(false);
                    setSelectedRequest(progressRequest);
                    setIsModalOpen(true);
                  }}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg flex items-center gap-2"
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
                  {tr('View Full Details')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Service Request Details Modal ── */}
      {isModalOpen && selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono font-bold text-slate-400 tracking-widest uppercase">
                      #{selectedRequest._id.slice(-6).toUpperCase()}
                    </span>
                    <StatusBadge status={selectedRequest.reqStatus} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 leading-tight">{selectedRequest.reqTitle}</h2>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="ml-4 p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-2xl">close</span>
                </button>
              </div>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span translate="no" className="notranslate material-symbols-outlined text-base">description</span>
                    {tr('Description')}
                  </h3>
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedRequest.reqDescription || tr('No description provided.')}
                    </p>
                  </div>
                </div>

                {/* Key Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-xl p-5 border border-indigo-200">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">payments</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Budget Range')}</p>
                        <p className="text-lg font-bold text-slate-900">{selectedRequest.reqBudgetRange || tr('Not specified')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-xl p-5 border border-emerald-200">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
                        <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">calendar_month</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Deadline')}</p>
                        <p className="text-lg font-bold text-slate-900">
                          {selectedRequest.reqDeadline ? formatDate(selectedRequest.reqDeadline) : tr('Not set')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-5 border border-amber-200">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
                        <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">sell</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Category')}</p>
                        <p className="text-lg font-bold text-slate-900">
                          {selectedRequest.reqCategory ? mapCategory(selectedRequest.reqCategory) : tr('Uncategorized')}
                        </p>
                        {selectedRequest.reqSubCategory && (
                          <p className="text-sm text-slate-600 mt-1">{tr(subCategoryLabel(selectedRequest.reqSubCategory))}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-5 border border-purple-200">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
                        <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">speed</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Urgency')}</p>
                        <p className="text-lg font-bold text-slate-900 capitalize">
                          {codeLabel('urgency', selectedRequest.reqUrgency)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Required Skills */}
                {selectedRequest.reqSkillsNeeded && selectedRequest.reqSkillsNeeded.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span translate="no" className="notranslate material-symbols-outlined text-base">psychology</span>
                      {tr('Required Skills')}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedRequest.reqSkillsNeeded.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-lg border border-indigo-200"
                        >
                          <span translate="no" className="notranslate material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quotes Info (if open) */}
                {selectedRequest.reqStatus === 'OPEN' && ((selectedRequest.reqTotalQuotes != null && selectedRequest.reqTotalQuotes > 0) || (selectedRequest.reqNewQuotesCount != null && selectedRequest.reqNewQuotesCount > 0)) && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Quotes Received')}</p>
                        {selectedRequest.reqTotalQuotes != null && selectedRequest.reqTotalQuotes > 0 && (
                        <p className="text-2xl font-bold text-emerald-700">
                            {selectedRequest.reqTotalQuotes}
                        </p>
                        )}
                      </div>
                      {(selectedRequest.reqNewQuotesCount ?? 0) > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">{tr('+{reqNewQuotesCount} New', { reqNewQuotesCount: selectedRequest.reqNewQuotesCount })}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Created')}</p>
                    <p className="text-sm font-semibold text-slate-600">
                      {selectedRequest.createdAt ? formatDate(selectedRequest.createdAt) : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Last Updated')}</p>
                    <p className="text-sm font-semibold text-slate-600">
                      {selectedRequest.updatedAt ? formatDate(selectedRequest.updatedAt) : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-white rounded-lg transition-colors border border-slate-200"
              >
                {tr('Close')}
              </button>
              <div className="flex items-center gap-3">
                {(selectedRequest.reqStatus === 'DRAFT' || selectedRequest.reqStatus === 'OPEN') && (
                  <button
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingRequest(selectedRequest);
                      setIsEditModalOpen(true);
                    }}
                    className="px-5 py-2.5 text-sm font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-200 flex items-center gap-2"
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-base">edit</span>
                    {tr('Edit')}
                  </button>
                )}
                {(selectedRequest.reqStatus === 'DRAFT' || selectedRequest.reqStatus === 'OPEN') && (
                  <button
                    onClick={() => handleCancelRequest(selectedRequest)}
                    disabled={isUpdatingStatus}
                    className="px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 flex items-center gap-2 disabled:opacity-50"
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-base">block</span>
                    {tr('Cancel request')}
                  </button>
                )}
                <button 
                  onClick={() => handlePrimaryAction(selectedRequest)}
                  disabled={isUpdatingStatus && selectedRequest.reqStatus === 'DRAFT'}
                  className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
                >
                  {actionIcon(selectedRequest.reqStatus) && (
                    <span translate="no" className="notranslate material-symbols-outlined text-sm">{actionIcon(selectedRequest.reqStatus)}</span>
                  )}
                  {actionLabel(selectedRequest.reqStatus)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Premium Edit Modal ── */}
      {isEditModalOpen && editingRequest && (
        <EditServiceRequestModal
          request={editingRequest}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingRequest(null);
          }}
          onSave={async (formData) => {
            try {
              const input: ServiceRequestUpdate = {
                _id: editingRequest._id,
              };

              if (formData.title) input.reqTitle = formData.title.trim();
              if (formData.description) input.reqDescription = formData.description.trim();
              // Sent only when changed, so a saved range like "3,000 - 5,000" is not cut to one number.
              if (formData.budgetRange && formData.budgetRange !== firstAmount(editingRequest.reqBudgetRange)) {
                input.reqBudgetRange = '$' + Number(formData.budgetRange).toLocaleString('en-US');
              }
              const oldDeadline = editingRequest.reqDeadline ? new Date(editingRequest.reqDeadline).toISOString().split('T')[0] : '';
              if (formData.deadline && formData.deadline !== oldDeadline) {
                const deadlineMsg = deadlineError(formData.deadline);
                if (deadlineMsg) {
                  showToast(deadlineMsg, 'error');
                  return;
                }
                input.reqDeadline = new Date(formData.deadline).toISOString();
              }
              if (formData.category) {
                input.reqCategory = formData.category;
                input.reqSubCategory = formData.subcategory || null;
              }
              input.reqUrgency = formData.urgency;
              input.reqSkillsNeeded = formData.skills;
              // Note: reqStatus is not updated here - only editable when DRAFT or OPEN
              // Status changes should use UPDATE_SERVICE_REQUEST_STATUS mutation

              await updateServiceRequest({ variables: { input } });
            } catch (error) {
              // Error handled in onError callback
            }
          }}
          isSaving={isUpdating}
        />
      )}

      {/* ── Premium Buyer Quotes Modal ── */}
      {isQuotesOpen && quotesForRequest && (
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
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Premium Buyer Quotes Modal Component
   ═══════════════════════════════════════════════════════════ */
interface BuyerQuotesModalProps {
  open: boolean;
  onClose: () => void;
  request: ServiceRequest;
  quotes: any[];
  loading: boolean;
  onAcceptQuote: (quoteId: string) => Promise<void>;
  onRejectQuote: (quoteId: string) => Promise<void>;
  isAccepting?: boolean;
  isRejecting?: boolean;
  refetchQuotes?: () => Promise<any>;
}

function BuyerQuotesModal({ open, onClose, request, quotes, loading, onAcceptQuote, onRejectQuote, isAccepting, isRejecting, refetchQuotes }: BuyerQuotesModalProps) {
  const [acceptingQuote, setAcceptingQuote] = useState<string | null>(null);
  const [rejectingQuote, setRejectingQuote] = useState<string | null>(null);

  if (!open) return null;

  const handleAccept = async (quoteId: string) => {
    setAcceptingQuote(quoteId);
    try {
      await onAcceptQuote(quoteId);
      if (refetchQuotes) await refetchQuotes();
    } finally {
      setAcceptingQuote(null);
    }
  };

  const handleReject = async (quoteId: string) => {
    setRejectingQuote(quoteId);
    try {
      await onRejectQuote(quoteId);
      if (refetchQuotes) await refetchQuotes();
    } finally {
      setRejectingQuote(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Simple Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{tr('Quotes Received')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {request.reqTitle || tr('Request #{value}', { value: request._id.slice(-6).toUpperCase() })}
              </p>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-3 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-2xl animate-spin">sync</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{tr('Loading quotes...')}</p>
            </div>
          ) : quotes.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 opacity-20">
                <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-slate-400">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{tr('No quotes yet')}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{tr('Providers haven\'t submitted quotes for this request')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {quotes.map((quote: any) => (
                <div
                  key={quote._id}
                  className={`p-5 rounded-xl border transition-all ${
                    quote.quoteStatus === 'ACCEPTED'
                      ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800'
                      : quote.quoteStatus === 'REJECTED'
                      ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">{tr('Provider')}</p>
                      <p className="text-base font-semibold text-slate-900 dark:text-white">
                        {quote.quoteProviderOrgData?.organizationName || tr('Unknown Provider')}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-lg font-semibold text-slate-900 dark:text-white">{currency()}{quote.quoteAmount?.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
                      {quote.quoteMessage}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {new Date(quote.createdAt).toLocaleDateString(dateLocale())}
                      </span>
                      {quote.quoteValidUntil && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-xs text-slate-400">{tr('Valid until {value}', { value: new Date(quote.quoteValidUntil).toLocaleDateString(dateLocale()) })}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        quote.quoteStatus === 'ACCEPTED' 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : quote.quoteStatus === 'REJECTED'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {codeLabel('quote', quote.quoteStatus)}
                      </span>
                      <button type="button" onClick={() => openChat(quote._id)} className="px-3 py-1.5 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
                        <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
                        {tr('Message')}
                      </button>
                      {quote.quoteStatus === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleReject(quote._id)}
                            disabled={rejectingQuote === quote._id || acceptingQuote === quote._id || isRejecting || isAccepting}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {(rejectingQuote === quote._id || isRejecting) ? (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-sm animate-spin">sync</span>
                                {tr('Rejecting...')}
                              </>
                            ) : (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
                                {tr('Reject')}
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleAccept(quote._id)}
                            disabled={acceptingQuote === quote._id || rejectingQuote === quote._id || isAccepting || isRejecting}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {(acceptingQuote === quote._id || isAccepting) ? (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-sm animate-spin">sync</span>
                                {tr('Accepting...')}
                              </>
                            ) : (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-sm">check_circle</span>
                                {tr('Accept')}
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Premium Edit Modal Component
   ═══════════════════════════════════════════════════════════ */
interface EditFormData {
  title: string;
  category: Category | '';
  subcategory: SubCategory | '';
  budgetRange: string;
  deadline: string;
  description: string;
  skills: string[];
  urgency: Urgency;
}

interface EditServiceRequestModalProps {
  request: ServiceRequest;
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: EditFormData) => Promise<void>;
  isSaving: boolean;
}

function EditServiceRequestModal({ request, isOpen, onClose, onSave, isSaving }: EditServiceRequestModalProps) {
  const [formData, setFormData] = useState<EditFormData>({
    title: request.reqTitle || '',
    category: oneOf(Category, request.reqCategory, '' as const),
    subcategory: oneOf(SubCategory, request.reqSubCategory, '' as const),
    budgetRange: firstAmount(request.reqBudgetRange),
    deadline: request.reqDeadline ? new Date(request.reqDeadline).toISOString().split('T')[0] : '',
    description: request.reqDescription || '',
    skills: request.reqSkillsNeeded || [],
    urgency: oneOf(Urgency, request.reqUrgency, Urgency.NORMAL),
  });

  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: request.reqTitle || '',
        category: oneOf(Category, request.reqCategory, '' as const),
        subcategory: oneOf(SubCategory, request.reqSubCategory, '' as const),
        budgetRange: firstAmount(request.reqBudgetRange),
        deadline: request.reqDeadline ? new Date(request.reqDeadline).toISOString().split('T')[0] : '',
        description: request.reqDescription || '',
        skills: request.reqSkillsNeeded || [],
        urgency: oneOf(Urgency, request.reqUrgency, Urgency.NORMAL),
      });
      setSkillInput('');
    }
  }, [isOpen, request]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isSaving, onClose]);

  const update = <K extends keyof EditFormData>(key: K, value: EditFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      update('skills', [...formData.skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    update('skills', formData.skills.filter((s) => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      showToast(tr('Please fill in the title and the description.'), 'error');
      return;
    }
    await onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Premium Header */}
        <div className="px-8 py-6 border-b border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-indigo-50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">edit</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{tr('Edit Service Request')}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">{tr('Update your request details')}</p>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isSaving}
              className="ml-4 p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-2xl">close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-6">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Request Title')}{' '}<span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder={tr('e.g. Web Design & Brand Identity Refresh')}
                className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 placeholder:text-slate-300"
                required
                disabled={isSaving}
              />
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {tr('Category')}{' '}<span className="text-red-400">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    update('category', oneOf(Category, e.target.value, '' as const));
                    update('subcategory', '');
                    update('skills', []);
                  }}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
                  required
                  disabled={isSaving}
                >
                  <option value="">{tr('Select Category')}</option>
                  {CATEGORIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {tr(label)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {tr('Subcategory')}
                </label>
                <select
                  value={formData.subcategory}
                  onChange={(e) => update('subcategory', oneOf(SubCategory, e.target.value, '' as const))}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
                  disabled={!formData.category || isSaving}
                >
                  <option value="">{tr('Select Subcategory')}</option>
                  {subOptions(formData.category).map(({ value, label }) => (
                    <option key={value} value={value}>
                      {tr(label)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Budget & Deadline */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {tr('Budget Range')}{' '}<span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">{currency()}</span>
                  <NumericInput
                    value={formData.budgetRange}
                    onValueChange={(v) => update('budgetRange', v)}
                    placeholder="3500"
                    className="w-full border border-slate-200 rounded-lg pl-14 pr-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 placeholder:text-slate-300"
                    required
                    disabled={isSaving}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {tr('Deadline')}{' '}<span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  min={deadlineBounds().min}
                  max={deadlineBounds().max}
                  value={formData.deadline}
                  onChange={(e) => update('deadline', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
                  required
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Urgency */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Urgency')}
              </label>
              <div className="flex gap-2">
                {Object.values(Urgency).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => update('urgency', u)}
                    disabled={isSaving}
                    className={`flex-1 py-3 rounded-lg text-sm font-bold capitalize transition-all border ${
                      formData.urgency === u
                        ? u === Urgency.CRITICAL
                          ? 'bg-red-50 text-red-700 border-red-200 shadow-sm'
                          : u === Urgency.URGENT
                            ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                        : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {codeLabel('urgency', u)}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Description')}{' '}<span className="text-red-400">*</span>
              </label>
              <textarea
                rows={8}
                value={formData.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder={tr('Describe the scope of work, deliverables, and any special requirements...')}
                className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 resize-y placeholder:text-slate-300"
                required
                disabled={isSaving}
              />
              <p className="text-xs text-slate-400 mt-1.5 text-right">{formData.description.length} / 2000</p>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Required Skills')}
              </label>
              <div className="flex flex-wrap items-center gap-2 p-3 border border-slate-200 rounded-lg bg-slate-50/50 mb-4 min-h-[48px]">
                {formData.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100"
                  >
                    {s}
                    {!isSaving && (
                      <button
                        type="button"
                        onClick={() => removeSkill(s)}
                        className="hover:text-red-500 transition-colors"
                      >
                        <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
                      </button>
                    )}
                  </span>
                ))}
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill(skillInput);
                    }
                  }}
                  placeholder={formData.skills.length ? tr('Add more...') : tr('Type a skill and press Enter...')}
                  className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-300"
                  disabled={isSaving}
                />
              </div>
              {formData.category && (
                <div className="flex flex-wrap gap-2">
                  {(CATEGORY_SKILLS[formData.category] ?? [])
                    .filter((s) => !formData.skills.includes(s))
                    .map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSkill(s)}
                        disabled={isSaving}
                        className="px-3 py-1.5 border border-dashed border-slate-200 rounded-lg text-xs font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        + {s}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </form>

        {/* Premium Footer */}
        <div className="px-8 py-5 border-t border-slate-200 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-white rounded-lg transition-colors border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {tr('Cancel')}
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSaving || !formData.title.trim() || !formData.description.trim()}
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {isSaving ? (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
                {tr('Saving...')}
              </>
            ) : (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-lg">save</span>
                {tr('Save Changes')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
