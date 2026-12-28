/** What the buttons on a request do. */
import { ServiceRequest } from './types';
import { tr } from '../../i18n';
import { ServiceRequestStatus } from '../../graphql/schema.generated';
import { showToast, toastError } from '../../utils/toast';
import { GET_QUOTES_BY_REQUEST } from '../../../apollo/user/query';
import { getHeaders } from '../../../apollo/utils';
import { openChat } from '../../utils/openChat';
import { useRequestUpdates } from './useRequestUpdates';
import { useRequestFilters } from './useRequestFilters';

type RequestActionsProps =
  Pick<ReturnType<typeof useRequestFilters>,
    'setIsModalOpen' | 'setQuotesForRequest' | 'setIsQuotesOpen' | 'setProgressRequest'
    | 'setIsProgressModalOpen' | 'setSelectedRequest'>
  & Record<'client' | 'router', any>
  & {
    updateServiceRequestStatus: ReturnType<typeof useRequestUpdates>['updateServiceRequestStatus'];
  };

function requestRowActions({ updateServiceRequestStatus, setIsModalOpen, client }: Pick<RequestActionsProps, 'updateServiceRequestStatus' | 'setIsModalOpen' | 'client'>) {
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

  return { messageProvider, handleCancelRequest };
}

/**
 * The main button depends on the status: publish a draft, view quotes, view progress or review.
 * Cancelling asks first, because waiting quotes are rejected.
 */
export function requestActions({ updateServiceRequestStatus, setIsModalOpen, client, setQuotesForRequest, setIsQuotesOpen, setProgressRequest, setIsProgressModalOpen, router, setSelectedRequest }: RequestActionsProps) {
  /** HANDLERS **/

  const { messageProvider, handleCancelRequest } = requestRowActions({ updateServiceRequestStatus, setIsModalOpen, client });

  const handlePrimaryAction = async (req: ServiceRequest) => {
    // DRAFT → publish immediately to OPEN
    if (req.reqStatus === 'DRAFT') {
      try {
        await updateServiceRequestStatus({
          variables: {
            requestId: req._id,
            status: ServiceRequestStatus.OPEN,
          },
        });
        // Success - the refetchQueries will update the list automatically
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

  return {
    messageProvider,
    handlePrimaryAction,
    handleCancelRequest,
  };
}
