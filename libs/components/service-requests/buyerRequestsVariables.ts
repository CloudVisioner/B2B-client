import { oneOf } from '../../graphql/oneOf';
import { ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';

/** Query variables of the buyer's request list, so reloads after a change ask for the same list. */
export function buyerRequestsVariables(statusFilter: string, debouncedSearch: string, sortBy: string) {
  return {
    input: {
      status: oneOf(ServiceRequestStatus, statusFilter.toUpperCase(), undefined),
      search: debouncedSearch || undefined,
      sortBy: sortBy === 'newest' ? 'createdAt' : sortBy === 'deadline' ? 'reqDeadline' : 'reqBudgetRange',
      sortOrder: SortOrder.desc,
      page: 1,
      limit: 50,
    },
  };
}
