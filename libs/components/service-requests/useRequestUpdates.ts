/** Saving an edited request and changing its status. */
import { useMutation } from '@apollo/client';
import { UPDATE_SERVICE_REQUEST, UPDATE_SERVICE_REQUEST_STATUS } from '../../../apollo/user/mutation';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_SERVICE_REQUESTS } from '../../../apollo/user/query';
import { oneOf } from '../../graphql/oneOf';
import { ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';
import { toastError } from '../../utils/toast';
import { tr } from '../../i18n';
import { useRequestFilters } from './useRequestFilters';

export function useRequestUpdates({ statusFilter, debouncedSearch, sortBy, setIsEditModalOpen, setEditingRequest }: {
  statusFilter: ReturnType<typeof useRequestFilters>['statusFilter'];
  debouncedSearch: ReturnType<typeof useRequestFilters>['debouncedSearch'];
  sortBy: ReturnType<typeof useRequestFilters>['sortBy'];
  setIsEditModalOpen: ReturnType<typeof useRequestFilters>['setIsEditModalOpen'];
  setEditingRequest: ReturnType<typeof useRequestFilters>['setEditingRequest'];
}) {
  // Update mutation
  const [updateServiceRequest, { loading: isUpdating }] = useMutation(UPDATE_SERVICE_REQUEST, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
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
    ],
    awaitRefetchQueries: true,
    onError: (error) => {
      console.error('Error updating service request status:', error);
      toastError(error, tr('We could not update this request. Please try again.'));
    },
  });

  return {
    updateServiceRequestStatus,
    isUpdatingStatus,
    updateServiceRequest,
    isUpdating,
  };
}
