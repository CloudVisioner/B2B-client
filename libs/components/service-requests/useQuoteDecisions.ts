/** Accept and reject a quote, then reload the request list and the open quotes. */
import { useMutation } from '@apollo/client';
import { ACCEPT_QUOTE, REJECT_QUOTE } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_SERVICE_REQUESTS, GET_QUOTES_BY_REQUEST } from '../../../apollo/user/query';
import { oneOf } from '../../graphql/oneOf';
import { ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';
import { toastError } from '../../utils/toast';
import { tr } from '../../i18n';
import { useRequestFilters } from './useRequestFilters';

export function useQuoteDecisions({ statusFilter, debouncedSearch, sortBy, isQuotesOpen, quotesForRequest, setNotificationToast }: {
  statusFilter: ReturnType<typeof useRequestFilters>['statusFilter'];
  debouncedSearch: ReturnType<typeof useRequestFilters>['debouncedSearch'];
  sortBy: ReturnType<typeof useRequestFilters>['sortBy'];
  isQuotesOpen: ReturnType<typeof useRequestFilters>['isQuotesOpen'];
  quotesForRequest: ReturnType<typeof useRequestFilters>['quotesForRequest'];
  setNotificationToast: ReturnType<typeof useRequestFilters>['setNotificationToast'];
}) {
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

  return {
    acceptQuote,
    rejectQuote,
    isAcceptingQuote,
    isRejectingQuote,
  };
}
