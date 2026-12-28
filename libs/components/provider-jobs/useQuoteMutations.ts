/** Send, change and withdraw a quote. */
import { useMutation } from '@apollo/client';
import { CREATE_QUOTE, UPDATE_QUOTE, DELETE_QUOTE } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { toastError } from '../../utils/toast';
import { tr } from '../../i18n';

type UseQuoteMutationsProps =
  Record<
    'setIsQuoteOpen' | 'setQuoteTarget' | 'setQuoteAmount' | 'setQuoteMessage' | 'setQuoteValidUntil'
    | 'refetch',
    any>;

export function useQuoteMutations({ setIsQuoteOpen, setQuoteTarget, setQuoteAmount, setQuoteMessage, setQuoteValidUntil, refetch }: UseQuoteMutationsProps) {
  const [createQuote, { loading: creatingQuote }] = useMutation(CREATE_QUOTE, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    onCompleted: async () => {
      setIsQuoteOpen(false);
      setQuoteTarget(null);
      setQuoteAmount(null);
      setQuoteMessage('');
      setQuoteValidUntil('');
      await refetch();
    },
    onError: (err) => {
      toastError(err, tr('We could not send your quote. Please try again.'));
    },
  });

  const [updateQuote, { loading: updatingQuote }] = useMutation(UPDATE_QUOTE, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    onCompleted: async () => {
      setIsQuoteOpen(false);
      setQuoteTarget(null);
      setQuoteAmount(null);
      setQuoteMessage('');
      setQuoteValidUntil('');
      await refetch();
    },
    onError: (err) => {
      toastError(err, tr('We could not update your quote. Please try again.'));
    },
  });

  const [deleteQuote, { loading: deletingQuote }] = useMutation(DELETE_QUOTE, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    onCompleted: async () => {
      await refetch();
    },
    onError: (err) => {
      toastError(err, tr('We could not delete your quote. Please try again.'));
    },
  });

  return { creatingQuote, updatingQuote, updateQuote, createQuote, deleteQuote, deletingQuote };
}
