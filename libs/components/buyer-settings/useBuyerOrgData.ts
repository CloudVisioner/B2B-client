import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

type UseBuyerOrgDataProps =
  Record<'successTimeoutRef' | 'setFormData' | 'setLogoPreview', any>
  & { isEditMode: boolean; logoFile: File | null; logoPreview: string };

export function useBuyerOrgData({ successTimeoutRef, isEditMode, logoFile, setFormData, logoPreview, setLogoPreview }: UseBuyerOrgDataProps) {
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

  return { refetch, getImageUrl, organizationExists, orgLoading };
}
