/** Numbers and accepted quote shown in the progress popup. */
import { useQuery } from '@apollo/client';
import { GET_QUOTES_BY_REQUEST } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { useRequestFilters } from './useRequestFilters';
import { useBuyerRequests } from './useBuyerRequests';

export function useRequestQuotes({ progressRequest, isProgressModalOpen, orgData, data }: {
  progressRequest: ReturnType<typeof useRequestFilters>['progressRequest'];
  isProgressModalOpen: ReturnType<typeof useRequestFilters>['isProgressModalOpen'];
  orgData: ReturnType<typeof useBuyerRequests>['orgData'];
  data: ReturnType<typeof useBuyerRequests>['data'];
}) {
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

  return {
    metaCounter,
    progressQuotesLoading,
    buyerOrganization,
    acceptedQuote,
  };
}
