/** Opens or highlights the job a link points to. */
import { ServiceRequest } from './types';
import { useEffect } from 'react';
import { useDemoFocus } from '../../utils/demoFocus';
import { filterAndSortJobs } from './filterAndSortJobs';

type UseJobDeepLinksProps =
  Record<'quoteData' | 'setQuotesTarget' | 'setIsQuotesViewOpen' | 'router' | 'cardsPerPage' | 'setCurrentPage', any>
  & {
    filteredJobs: ReturnType<typeof filterAndSortJobs>['filteredJobs']; openRequests: ServiceRequest[];
    quoteIdFromUrl: string | undefined; isQuotesViewOpen: boolean; quotesTarget: ServiceRequest | null;
    isQuoteOpen: boolean; quoteTarget: ServiceRequest | null; currentPage: number;
  };

export function useJobDeepLinks({ openRequests, quoteIdFromUrl, quoteData, setQuotesTarget, setIsQuotesViewOpen, router, isQuotesViewOpen, quotesTarget, isQuoteOpen, quoteTarget, filteredJobs, cardsPerPage, currentPage, setCurrentPage }: UseJobDeepLinksProps) {
  // Effect to handle quoteId from URL and open quotes modal (moved after openRequests definition)
  useEffect(() => {
    if (quoteIdFromUrl && quoteData?.getQuoteById && openRequests.length > 0) {
      const requestId = quoteData.getQuoteById.quoteServiceReqId;
      if (requestId) {
        // Find the request in the list and open quotes modal
        const request = openRequests.find((r: ServiceRequest) => r._id === requestId);
        if (request) {
          setQuotesTarget(request);
          setIsQuotesViewOpen(true);
          // Clear the query parameter
          router.replace('/provider/jobs', undefined, { shallow: true });
        }
      }
    }
  }, [quoteIdFromUrl, quoteData, openRequests, router]);

  useDemoFocus(isQuotesViewOpen ? quotesTarget : isQuoteOpen ? quoteTarget : null);

  // "Switch side" in the demo arrives with ?requestId=: bring that job into view and outline it
  const wantedRequest = typeof router.query.requestId === 'string' ? router.query.requestId : '';
  useEffect(() => {
    if (!wantedRequest || openRequests.length === 0) return;
    const index = filteredJobs.findIndex((job) => job._id === wantedRequest);
    if (index < 0) return;
    const page = Math.floor(index / cardsPerPage) + 1;
    if (page !== currentPage) return setCurrentPage(page);
    const card = document.getElementById(`job-${wantedRequest}`);
    if (!card) return;
    card.scrollIntoView({ block: 'center' });
    card.classList.add('ring-4', 'ring-indigo-500');
  }, [wantedRequest, openRequests.length, currentPage]);
}
