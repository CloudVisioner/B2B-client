/** Opens the right popup when the page is reached from a link (notification, email or demo switch). */
import { useQuery } from '@apollo/client';
import { GET_QUOTE_BY_ID } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { useEffect } from 'react';
import { ServiceRequest } from './types';
import { useDemoFocus } from '../../utils/demoFocus';
import { useBuyerRequests } from './useBuyerRequests';
import { useRequestFilters } from './useRequestFilters';

export function useRequestDeepLinks({ router, serviceRequests, setQuotesForRequest, setIsQuotesOpen, isQuotesOpen, quotesForRequest, isProgressModalOpen, progressRequest, isModalOpen, selectedRequest }: {
  router: any;
  serviceRequests: ReturnType<typeof useBuyerRequests>['serviceRequests'];
  setQuotesForRequest: ReturnType<typeof useRequestFilters>['setQuotesForRequest'];
  setIsQuotesOpen: ReturnType<typeof useRequestFilters>['setIsQuotesOpen'];
  isQuotesOpen: ReturnType<typeof useRequestFilters>['isQuotesOpen'];
  quotesForRequest: ReturnType<typeof useRequestFilters>['quotesForRequest'];
  isProgressModalOpen: ReturnType<typeof useRequestFilters>['isProgressModalOpen'];
  progressRequest: ReturnType<typeof useRequestFilters>['progressRequest'];
  isModalOpen: ReturnType<typeof useRequestFilters>['isModalOpen'];
  selectedRequest: ReturnType<typeof useRequestFilters>['selectedRequest'];
}) {
  // Handle quoteId from URL (from notification click)
  const quoteIdFromUrl = router.query.quoteId as string | undefined;

  // Fetch quote by ID to get requestId when quoteId is in URL
  const { data: quoteData } = useQuery(GET_QUOTE_BY_ID, {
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

  return {
    quotesRequestId,
  };
}
