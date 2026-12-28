/** Connects the quote list popup to the page. */
import { ViewQuotesModal } from './ViewQuotesModal';
import { toDateTimeValue } from '@/libs/utils/dateInput';
import { tr } from '../../i18n';
import { useJobBoardState } from './useJobBoardState';
import { useJobQuotes } from './useJobQuotes';
import { useOpenRequests } from './useOpenRequests';
import { useQuoteMutations } from './useQuoteMutations';

interface ViewQuotesModalContainerProps {
  isQuotesViewOpen: ReturnType<typeof useJobBoardState>['isQuotesViewOpen'];
  setIsQuotesViewOpen: ReturnType<typeof useJobBoardState>['setIsQuotesViewOpen'];
  setQuotesTarget: ReturnType<typeof useJobBoardState>['setQuotesTarget'];
  quotesTarget: ReturnType<typeof useJobBoardState>['quotesTarget'];
  quotesData: ReturnType<typeof useJobQuotes>['quotesData'];
  quotesLoading: ReturnType<typeof useJobQuotes>['quotesLoading'];
  providerOrgId: ReturnType<typeof useOpenRequests>['providerOrgId'];
  currentUser: any;
  setEditingQuote: ReturnType<typeof useJobBoardState>['setEditingQuote'];
  setQuoteTarget: ReturnType<typeof useJobBoardState>['setQuoteTarget'];
  setQuoteAmount: ReturnType<typeof useJobBoardState>['setQuoteAmount'];
  setQuoteMessage: ReturnType<typeof useJobBoardState>['setQuoteMessage'];
  setQuoteValidUntil: ReturnType<typeof useJobBoardState>['setQuoteValidUntil'];
  setIsQuoteOpen: ReturnType<typeof useJobBoardState>['setIsQuoteOpen'];
  deleteQuote: ReturnType<typeof useQuoteMutations>['deleteQuote'];
  deletingQuote: ReturnType<typeof useQuoteMutations>['deletingQuote'];
}

export function ViewQuotesModalContainer({ isQuotesViewOpen, setIsQuotesViewOpen, setQuotesTarget, quotesTarget, quotesData, quotesLoading, providerOrgId, currentUser, setEditingQuote, setQuoteTarget, setQuoteAmount, setQuoteMessage, setQuoteValidUntil, setIsQuoteOpen, deleteQuote, deletingQuote }: ViewQuotesModalContainerProps) {
  return (
    <ViewQuotesModal
      open={isQuotesViewOpen}
      onClose={() => {
        setIsQuotesViewOpen(false);
        setQuotesTarget(null);
      }}
      job={quotesTarget}
      quotes={quotesData?.getQuotesByRequest || []}
      loading={quotesLoading}
      providerOrgId={providerOrgId}
      currentUserId={currentUser?._id}
      onEditQuote={(quote) => {
        // Store the quote being edited first
        setEditingQuote(quote);
        // Set the job target (use quotesTarget which is the current job being viewed)
        setQuoteTarget(quotesTarget);
        // Pre-fill form data
        setQuoteAmount(quote.quoteAmount);
        setQuoteMessage(quote.quoteMessage);
        if (quote.quoteValidUntil) {
          const date = new Date(quote.quoteValidUntil);
          setQuoteValidUntil(toDateTimeValue(date));
        } else {
          setQuoteValidUntil('');
        }
        // Close View Quotes modal
        setIsQuotesViewOpen(false);
        setQuotesTarget(null);
        // Open edit modal after a small delay to ensure state is set
        setTimeout(() => {
          setIsQuoteOpen(true);
        }, 100);
      }}
      onResubmitQuote={(quote) => {
        // For rejected quotes, allow resubmission with modified quote
        // Set the job target
        setQuoteTarget(quotesTarget);
        // Pre-fill form data from rejected quote (provider can modify)
        setQuoteAmount(quote.quoteAmount);
        setQuoteMessage(quote.quoteMessage);
        if (quote.quoteValidUntil) {
          const date = new Date(quote.quoteValidUntil);
          setQuoteValidUntil(toDateTimeValue(date));
        } else {
          setQuoteValidUntil('');
        }
        // Clear editing quote since this is a new submission
        setEditingQuote(null);
        // Close View Quotes modal
        setIsQuotesViewOpen(false);
        setQuotesTarget(null);
        // Open propose modal after a small delay to ensure state is set
        setTimeout(() => {
          setIsQuoteOpen(true);
        }, 100);
      }}
      onDeleteQuote={(quoteId) => {
        if (confirm(tr('Are you sure you want to delete this quote? You can submit a new one after deletion.'))) {
          deleteQuote({ variables: { quoteId } });
        }
      }}
      deletingQuote={deletingQuote}
    />
  );
}
