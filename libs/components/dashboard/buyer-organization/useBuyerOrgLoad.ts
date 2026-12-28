import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../../apollo/user/query';
import { isLoggedIn } from '../../../auth';
import { getHeaders } from '../../../../apollo/utils';
import { GRAPHQL_URL } from '@/config/urls';

export function useBuyerOrgLoad({ successTimeoutRef, isEditMode, setFormData, logoFile, setLogoPreview }: {
  successTimeoutRef: any;
  isEditMode: boolean;
  setFormData: any;
  logoFile: File | null;
  setLogoPreview: any;
}) {
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
    };
  }, []);

  // Fetch existing organization data
  const { data: orgData, loading: orgLoading, refetch } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    notifyOnNetworkStatusChange: true,
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl =
      GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  useEffect(() => {
    if (orgData?.getBuyerOrganization) {
      const org = orgData.getBuyerOrganization;
      // organizationImage is now a string, not an array
      // ✅ Safety check: ensure it's always a string, even if backend returns array
      let logoUrl = '';
      if (Array.isArray(org.organizationImage)) {
        logoUrl = org.organizationImage[0] || '';
      } else {
        logoUrl = org.organizationImage || '';
      }

      // Only update form data if not in edit mode (to avoid overwriting user input while editing)
      if (!isEditMode) {
        setFormData({
          orgName: org.organizationName || '',
          industry: org.organizationIndustry || '',
          location: org.organizationLocation || org.organizationCountry || '',
          description: org.organizationDescription || '',
          logoUrl: logoUrl,
        });
      }

      // Always update logo preview if we have a logo URL and no file is being uploaded
      if (logoUrl && !logoFile) {
        const fullImageUrl = getImageUrl(logoUrl);
        setLogoPreview((prev) => {
          if (prev && prev.startsWith('blob:')) {
            URL.revokeObjectURL(prev);
          }
          return fullImageUrl;
        });
      } else if (!logoUrl && !logoFile) {
        setLogoPreview((prev) => {
          if (prev && prev.startsWith('blob:')) {
            URL.revokeObjectURL(prev);
          }
          return '';
        });
      }
    }
  }, [orgData, isEditMode, logoFile]);

  const organizationExists = orgData?.getBuyerOrganization?._id;

  return {
    organizationExists,
    orgData,
    refetch,
    getImageUrl,
    orgLoading,
  };
}
