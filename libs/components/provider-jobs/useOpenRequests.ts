/** Loads open requests and the provider's company. */
import { useQuery } from '@apollo/client';
import { GET_SERVICE_REQUESTS, GET_PROVIDER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { Category, ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';
import { oneOf } from '../../graphql/oneOf';
import { getHeaders } from '../../../apollo/utils';

type UseOpenRequestsProps =
  { sortBy: "newest" | "budget" | "urgent"; mounted: boolean; selectedCategory: string };

export function useOpenRequests({ sortBy, mounted, selectedCategory }: UseOpenRequestsProps) {
  // ========== UTILITIES ==========
  const getSortField = (): string => {
    switch (sortBy) {
      case 'newest': return 'createdAt';
      case 'budget': return 'reqBudgetRange';
      case 'urgent': return 'reqUrgency';
      default: return 'createdAt';
    }
  };

  // ========== APOLLO REQUESTS ==========
  const { data, loading, error, refetch } = useQuery(GET_SERVICE_REQUESTS, {
    skip: !isLoggedIn() || !mounted,
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    variables: {
      input: {
        page: 1,
        limit: 50,
        sort: getSortField(),
        sortOrder: SortOrder.desc,
        search: {
          reqStatus: ServiceRequestStatus.OPEN, // Only fetch OPEN requests - DRAFT, ACTIVE, COMPLETED, CLOSED are hidden
          reqCategory: oneOf(Category, selectedCategory, undefined),
          // Note: reqSubCategory is not supported by backend ServiceRequestSearch type
          // Filtering by subcategory will be done client-side instead
        },
      },
    },
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const { data: providerOrgData } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });
  const providerOrgId: string | undefined = providerOrgData?.getProviderOrganization?._id;

  return { refetch, data, loading, error, providerOrgId };
}
