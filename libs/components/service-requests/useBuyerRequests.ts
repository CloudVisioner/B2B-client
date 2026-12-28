/** Loads the buyer's requests (filter, search, sort) and company. */
import { useQuery } from '@apollo/client';
import { GET_BUYER_SERVICE_REQUESTS, GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { useEffect } from 'react';
import { useRequestFilters } from './useRequestFilters';
import { buyerRequestsVariables } from './buyerRequestsVariables';

type UseBuyerRequestsProps =
  Pick<ReturnType<typeof useRequestFilters>, 'statusFilter' | 'debouncedSearch' | 'sortBy' | 'setStatusFilter'>
  & { router: any };

export function useBuyerRequests({ statusFilter, debouncedSearch, sortBy, router, setStatusFilter }: UseBuyerRequestsProps) {
  // Fetch service requests from backend
  // Apollo auto-refetches when variables change, so no manual refetch effect needed
  const { data, loading, error } = useQuery(GET_BUYER_SERVICE_REQUESTS, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    variables: buyerRequestsVariables(statusFilter, debouncedSearch, sortBy),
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

  return { serviceRequests, orgData, data, loading, error };
}
