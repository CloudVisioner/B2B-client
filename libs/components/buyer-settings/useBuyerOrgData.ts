import { GRAPHQL_URL } from '@/config/urls';
import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';

export function useBuyerOrgData({ successTimeoutRef, isEditMode, logoFile, setFormData, logoPreview, setLogoPreview }: {
  successTimeoutRef: any;
  isEditMode: boolean;
  logoFile: File | null;
  setFormData: any;
  logoPreview: string;
  setLogoPreview: any;
}) {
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

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
    };
  }, []);

  const { data: orgData, loading: orgLoading, refetch } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    onCompleted: (data) => {
      if (data?.getBuyerOrganization) {
        const org = data.getBuyerOrganization;
        // organizationImage is now a string, not an array
        // ✅ Safety check: ensure it's always a string, even if backend returns array
        let logoUrl = '';
        if (Array.isArray(org.organizationImage)) {
          logoUrl = org.organizationImage[0] || '';
        } else {
          logoUrl = org.organizationImage || '';
        }

        if (!isEditMode && !logoFile) {
          setFormData({
            orgName: org.organizationName || '',
            industry: org.organizationIndustry || '',
            location: org.organizationLocation || org.organizationCountry || '',
            description: org.organizationDescription || '',
            logoUrl: logoUrl,
          });

          if (logoUrl) {
            if (logoPreview && logoPreview.startsWith('blob:')) {
              URL.revokeObjectURL(logoPreview);
            }
            const fullImageUrl = getImageUrl(logoUrl);
            setLogoPreview(fullImageUrl);
          } else if (!logoFile) {
            setLogoPreview('');
          }
        }
      }
    },
  });

  const organizationExists = orgData?.getBuyerOrganization?._id;

  return {
    refetch,
    getImageUrl,
    organizationExists,
    orgLoading,
  };
}
