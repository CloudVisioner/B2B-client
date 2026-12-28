import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

type UseBuyerOrgLoadProps =
  Record<'successTimeoutRef' | 'setFormData' | 'setLogoPreview', any>
  & { isEditMode: boolean; logoFile: File | null };

function useBuyerOrganizationQuery({ successTimeoutRef }: Pick<UseBuyerOrgLoadProps, 'successTimeoutRef'>) {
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

  return { orgData, refetch, orgLoading };
}

export function useBuyerOrgLoad({ successTimeoutRef, isEditMode, setFormData, logoFile, setLogoPreview }: UseBuyerOrgLoadProps) {
  const { orgData, refetch, orgLoading } = useBuyerOrganizationQuery({ successTimeoutRef });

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

  return { organizationExists, orgData, refetch, getImageUrl, orgLoading };
}
