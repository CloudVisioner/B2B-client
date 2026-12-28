/** Saving an edited request and changing its status. */
import { useMutation } from '@apollo/client';
import { UPDATE_SERVICE_REQUEST, UPDATE_SERVICE_REQUEST_STATUS } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_SERVICE_REQUESTS } from '../../../apollo/user/query';
import { toastError } from '../../utils/toast';
import { tr } from '../../i18n';
import { useRequestFilters } from './useRequestFilters';
import { buyerRequestsVariables } from './buyerRequestsVariables';

type UseRequestUpdatesProps =
  Pick<ReturnType<typeof useRequestFilters>,
    'statusFilter' | 'debouncedSearch' | 'sortBy' | 'setIsEditModalOpen' | 'setEditingRequest'>;

export function useRequestUpdates({ statusFilter, debouncedSearch, sortBy, setIsEditModalOpen, setEditingRequest }: UseRequestUpdatesProps) {
  // Update mutation
  const [updateServiceRequest, { loading: isUpdating }] = useMutation(UPDATE_SERVICE_REQUEST, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_BUYER_SERVICE_REQUESTS,
        variables: buyerRequestsVariables(statusFilter, debouncedSearch, sortBy),
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setIsEditModalOpen(false);
      setEditingRequest(null);
    },
    onError: (error) => {
      toastError(error, tr('We could not save your changes. Please try again.'));
    },
  });

  // Dedicated status mutation for actions like publishing a draft
  const [updateServiceRequestStatus, { loading: isUpdatingStatus }] = useMutation(UPDATE_SERVICE_REQUEST_STATUS, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_BUYER_SERVICE_REQUESTS,
        variables: buyerRequestsVariables(statusFilter, debouncedSearch, sortBy),
      },
    ],
    awaitRefetchQueries: true,
    onError: (error) => {
      console.error('Error updating service request status:', error);
      toastError(error, tr('We could not update this request. Please try again.'));
    },
  });

  return { updateServiceRequestStatus, isUpdatingStatus, updateServiceRequest, isUpdating };
}
