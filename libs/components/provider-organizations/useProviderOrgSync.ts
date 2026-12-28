import { useEffect } from 'react';
import { oneOf } from '../../graphql/oneOf';
import { Category, SubCategory } from '../../graphql/schema.generated';

type UseProviderOrgSyncProps =
  Record<
    'orgData' | 'imageBlobUrlRef' | 'setImagePreview' | 'setFormData' | 'setImageFile' | 'setSelectedCategory'
    | 'orgError' | 'setIsEditMode',
    any>
  & {
    imageFile: File | null; getImageUrl: (imagePath: string | null | undefined) => string; isEditMode: boolean;
    orgLoading: boolean;
  };

type UseOrganizationExistsArgs = Pick<UseProviderOrgSyncProps, 'orgError' | 'orgData' | 'orgLoading' | 'isEditMode' | 'setIsEditMode'>;

function useOrganizationExists({ orgError, orgData, orgLoading, isEditMode, setIsEditMode }: UseOrganizationExistsArgs) {
  useEffect(() => {
    if (orgError) {
      console.error('Error loading organization:', orgError);
    }
  }, [orgError]);

  // More robust check: organization exists only if we have a valid _id
  const organizationExists = Boolean(
    orgData?.getProviderOrganization?._id && 
    typeof orgData.getProviderOrganization._id === 'string' && 
    orgData.getProviderOrganization._id.trim().length > 0
  );

  // Auto-enable edit mode if no organization exists and data has loaded
  useEffect(() => {
    if (!orgLoading && orgData !== undefined && !organizationExists && !isEditMode) {
      setIsEditMode(true);
    }
  }, [orgLoading, orgData, organizationExists, isEditMode]);

  return { organizationExists };
}

export function useProviderOrgSync({ orgData, imageFile, getImageUrl, imageBlobUrlRef, setImagePreview, isEditMode, setFormData, setImageFile, setSelectedCategory, orgError, orgLoading, setIsEditMode }: UseProviderOrgSyncProps) {
  // Update form data when organization data is loaded
  useEffect(() => {
    if (orgData?.getProviderOrganization) {
      const org = orgData.getProviderOrganization;
      const categories = Array.isArray(org.categoryId) ? org.categoryId : org.categoryId ? [org.categoryId] : [];
      const subCategories = Array.isArray(org.subCategory) ? org.subCategory : org.subCategory ? [org.subCategory] : [];

      // Always set image preview if organization has an image (unless user has selected a new file)
      if (org.organizationImage && !imageFile) {
        const fullImageUrl = getImageUrl(org.organizationImage);
        // Clean up any existing blob URL before setting a server URL
        if (imageBlobUrlRef.current) {
          URL.revokeObjectURL(imageBlobUrlRef.current);
          imageBlobUrlRef.current = null;
        }
        setImagePreview((prev) => (prev === fullImageUrl ? prev : fullImageUrl));
      } else if (!org.organizationImage && !imageFile && !isEditMode) {
        // Only clear preview if there's no image file selected, no org image, and not in edit mode
        if (imageBlobUrlRef.current) {
          URL.revokeObjectURL(imageBlobUrlRef.current);
          imageBlobUrlRef.current = null;
        }
        setImagePreview('');
      }

      // Only update form data if not in edit mode to avoid overwriting user input
      if (!isEditMode) {
        setFormData((prev) => ({
          ...prev,
          organizationName: org.organizationName || '',
          organizationDescription: org.organizationDescription || '',
          organizationContactEmail: org.organizationContactEmail || '',
          organizationCountry: org.organizationCountry || '',
          organizationCategories: (categories as string[]).flatMap((c) => oneOf(Category, c, [])),
          organizationSubCategories: (subCategories as string[]).flatMap((c) => oneOf(SubCategory, c, [])),
          organizationImage: org.organizationImage || '',
        }));
        // Clear imageFile when exiting edit mode
        setImageFile(null);
        if (categories.length > 0) {
          setSelectedCategory(categories[0]);
        }
      }
    } else if (orgData && !orgData.getProviderOrganization) {
      // If no organization exists and not in edit mode, clear image preview
      if (!isEditMode && !imageFile) {
        if (imageBlobUrlRef.current) {
          URL.revokeObjectURL(imageBlobUrlRef.current);
          imageBlobUrlRef.current = null;
        }
        setImagePreview('');
      }
    }
  }, [orgData, isEditMode, imageFile]);

  // Log errors
  const { organizationExists } = useOrganizationExists({ orgError, orgData, orgLoading, isEditMode, setIsEditMode });

  return {
    organizationExists,
  };
}
