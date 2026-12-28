/** Loads the quotes of the selected job, and a quote named in the link. */
import { useQuery } from '@apollo/client';
import { GET_QUOTES_BY_REQUEST, GET_QUOTE_BY_ID } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { useEffect } from 'react';
import { ServiceRequest } from './types';

type UseJobQuotesProps =
  Record<'router' | 'setMounted' | 'currentUser', any>
  & {
    mounted: boolean; quotesTarget: ServiceRequest | null; quoteTarget: ServiceRequest | null;
    isQuotesViewOpen: boolean; isQuoteOpen: boolean;
  };

export function useJobQuotes({ router, mounted, quotesTarget, quoteTarget, isQuotesViewOpen, isQuoteOpen, setMounted, currentUser }: UseJobQuotesProps) {
  // Handle quoteId from URL (from notification click)
  const quoteIdFromUrl = router.query.quoteId as string | undefined;

  // Fetch quote by ID to get requestId when quoteId is in URL
  const { data: quoteData } = useQuery(GET_QUOTE_BY_ID, {
    variables: { quoteId: quoteIdFromUrl || '' },
    skip: !quoteIdFromUrl || !isLoggedIn() || !mounted || quoteIdFromUrl.length !== 24,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all',
  });

  // Quotes for a given request (for "View" action and Propose modal)
  const currentRequestId = quotesTarget?._id || quoteTarget?._id;
  const isValidRequestId = currentRequestId && currentRequestId.length === 24;
  const shouldFetchQuotes = (isQuotesViewOpen || isQuoteOpen) && isValidRequestId;
  const { data: quotesData, loading: quotesLoading } = useQuery(GET_QUOTES_BY_REQUEST, {
    variables: { requestId: isValidRequestId ? currentRequestId : '' },
    skip: !shouldFetchQuotes || !isValidRequestId,
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all',
  });

  // ========== LIFECYCLES ==========
  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/login?reason=login');
      return;
    }
    const role = currentUser?.userRole;
    if (role && role !== 'PROVIDER' && role !== 'provider') {
      router.push('/dashboard');
    }
  }, [router, currentUser]);

  return { quoteIdFromUrl, quoteData, quotesData, quotesLoading };
}
