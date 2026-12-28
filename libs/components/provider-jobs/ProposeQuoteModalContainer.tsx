/** Connects the quote form to the page: one quote per company, edit it while it is pending. */
import { ProposeQuoteModal } from './ProposeQuoteModal';
import { validUntilToIso, validUntilError } from '../../utils/quoteDate';
import { showToast } from '../../utils/toast';
import { tr } from '../../i18n';
import { useJobBoardState } from './useJobBoardState';
import { useQuoteMutations } from './useQuoteMutations';
import { useOpenRequests } from './useOpenRequests';
import { useJobQuotes } from './useJobQuotes';

interface ProposeQuoteModalContainerProps {
  isQuoteOpen: ReturnType<typeof useJobBoardState>['isQuoteOpen'];
  setIsQuoteOpen: ReturnType<typeof useJobBoardState>['setIsQuoteOpen'];
  setQuoteTarget: ReturnType<typeof useJobBoardState>['setQuoteTarget'];
  setQuoteAmount: ReturnType<typeof useJobBoardState>['setQuoteAmount'];
  setQuoteMessage: ReturnType<typeof useJobBoardState>['setQuoteMessage'];
  setQuoteValidUntil: ReturnType<typeof useJobBoardState>['setQuoteValidUntil'];
  setEditingQuote: ReturnType<typeof useJobBoardState>['setEditingQuote'];
  quoteTarget: ReturnType<typeof useJobBoardState>['quoteTarget'];
  creatingQuote: ReturnType<typeof useQuoteMutations>['creatingQuote'];
  updatingQuote: ReturnType<typeof useQuoteMutations>['updatingQuote'];
  providerOrgId: ReturnType<typeof useOpenRequests>['providerOrgId'];
  editingQuote: ReturnType<typeof useJobBoardState>['editingQuote'];
  quotesData: ReturnType<typeof useJobQuotes>['quotesData'];
  currentUser: any;
  quoteAmount: ReturnType<typeof useJobBoardState>['quoteAmount'];
  quoteMessage: ReturnType<typeof useJobBoardState>['quoteMessage'];
  quoteValidUntil: ReturnType<typeof useJobBoardState>['quoteValidUntil'];
  updateQuote: ReturnType<typeof useQuoteMutations>['updateQuote'];
  createQuote: ReturnType<typeof useQuoteMutations>['createQuote'];
}

export function ProposeQuoteModalContainer({ isQuoteOpen, setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage, setQuoteValidUntil, setEditingQuote, quoteTarget, creatingQuote, updatingQuote, providerOrgId, editingQuote, quotesData, currentUser, quoteAmount, quoteMessage, quoteValidUntil, updateQuote, createQuote }: ProposeQuoteModalContainerProps) {
  return (
    <ProposeQuoteModal
      open={isQuoteOpen}
      onClose={() => {
        setIsQuoteOpen(false);
        setQuoteTarget(null);
        setQuoteAmount(null);
        setQuoteMessage('');
        setQuoteValidUntil('');
        setEditingQuote(null);
      }}
      job={quoteTarget}
      disabled={creatingQuote || updatingQuote}
      providerOrgId={providerOrgId}
      existingQuote={editingQuote || (quoteTarget ? (quotesData?.getQuotesByRequest || []).find((q: any) => 
        (providerOrgId && q?.quoteProviderOrgData?._id === providerOrgId) || 
        (currentUser?._id && q?.quoteCreatedByUserData?._id === currentUser?._id)
      ) : undefined)}
      initialAmount={quoteAmount}
      initialMessage={quoteMessage}
      initialValidUntil={quoteValidUntil}
      onSubmit={({ amount, message, validUntil }) => {
        if (!providerOrgId || !quoteTarget) return;
        const validUntilIso = validUntilToIso(validUntil, quoteTarget.reqDeadline);
        if (!validUntilIso) {
          showToast(validUntilError(validUntil, quoteTarget.reqDeadline) || tr('Please choose a Valid Until date.'), 'error');
          return;
        }
        // Disallow quoting if request is not OPEN
        if (quoteTarget.reqStatus !== 'OPEN') {
          showToast(tr('This request is not open for quotes.'), 'error');
          return;
        }
        // Check if quote already exists
        const existingQuote = (quotesData?.getQuotesByRequest || []).find((q: any) => 
          (providerOrgId && q?.quoteProviderOrgData?._id === providerOrgId) || 
          (currentUser?._id && q?.quoteCreatedByUserData?._id === currentUser?._id)
        );

        // If editing an existing PENDING quote, use UPDATE_QUOTE
        if (existingQuote && existingQuote.quoteStatus === 'PENDING') {
          updateQuote({
            variables: {
              input: {
                quoteId: existingQuote._id, // Use quoteId (not _id) as per API spec
                quoteMessage: message.trim(),
                quoteAmount: amount,
                quoteValidUntil: validUntilIso,
              },
            },
          });
        } else if (existingQuote && existingQuote.quoteStatus === 'REJECTED') {
          // If quote was rejected, allow provider to submit a new/modified quote
          // This creates a new quote (not updating the rejected one)
          createQuote({
            variables: {
              orgId: providerOrgId,
              input: {
                quoteServiceReqId: quoteTarget._id,
                quoteMessage: message.trim(),
                quoteAmount: amount,
                quoteValidUntil: validUntilIso,
              },
            },
          });
        } else if (existingQuote && existingQuote.quoteStatus === 'ACCEPTED') {
          showToast(tr('You already have an accepted quote for this request.'), 'error');
          return;
        } else {
          // Create new quote (no existing quote or first time submitting)
          createQuote({
            variables: {
              orgId: providerOrgId,
              input: {
                quoteServiceReqId: quoteTarget._id,
                quoteMessage: message.trim(),
                quoteAmount: amount,
                quoteValidUntil: validUntilIso,
              },
            },
          });
        }
      }}
    />
  );
}
