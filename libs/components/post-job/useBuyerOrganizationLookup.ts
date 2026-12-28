import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn, getTokenRole } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

export function useBuyerOrganizationLookup() {
  // Fetch organization data from backend
  const { data: orgData, loading: orgLoading } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn() || getTokenRole() === 'PROVIDER',
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const userOrganization = orgData?.getBuyerOrganization;
  const organizationId = userOrganization?._id;

  return {
    organizationId,
    userOrganization,
    getImageUrl,
    orgLoading,
  };
}
