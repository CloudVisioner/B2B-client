import { GRAPHQL_URL } from '@/config/urls';
import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn, getTokenRole } from '../../auth';
import { getHeaders } from '../../../apollo/utils';

export function useBuyerOrganizationLookup() {
  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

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
