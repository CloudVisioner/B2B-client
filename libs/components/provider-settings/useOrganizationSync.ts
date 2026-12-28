import { useEffect } from 'react';
import { oneOf } from '../../graphql/oneOf';
import { Category, SubCategory } from '../../graphql/schema.generated';
import { organizationInputHandlers } from './organizationInputHandlers';

type UseOrganizationSyncProps =
  Record<
    'successTimeoutRef' | 'imageBlobUrlRef' | 'orgData' | 'setImagePreview' | 'setFormData' | 'setImageFile'
    | 'setSelectedCategory' | 'orgError',
    any>
  & {
    getImageUrl: ReturnType<typeof organizationInputHandlers>['getImageUrl']; imageFile: File | null;
    isEditMode: boolean; selectedCategory: string;
  };

export function useOrganizationSync({ successTimeoutRef, imageBlobUrlRef, orgData, imageFile, getImageUrl, setImagePreview, setFormData, isEditMode, setImageFile, selectedCategory, setSelectedCategory, orgError }: UseOrganizationSyncProps) {
  // ========== LIFECYCLES ==========
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
      if (imageBlobUrlRef.current) {
        URL.revokeObjectURL(imageBlobUrlRef.current);
        imageBlobUrlRef.current = null;
      }
    };
  }, []);

  // ========== LIFECYCLES ==========
  useEffect(() => {
    if (orgData?.getProviderOrganization) {
      const org = orgData.getProviderOrganization;
      const categories =
        Array.isArray(org.organizationCategories) && org.organizationCategories.length > 0
          ? [...org.organizationCategories]
          : Array.isArray(org.categoryId)
            ? org.categoryId
            : org.categoryId
              ? [org.categoryId]
              : [];
      const subCategories =
        Array.isArray(org.organizationSubCategories) && org.organizationSubCategories.length > 0
          ? [...org.organizationSubCategories]
          : Array.isArray(org.subCategory)
            ? org.subCategory
            : org.subCategory
              ? [org.subCategory]
              : [];

      // Always set image preview if organization has an image (unless user has selected a new file)
      if (org.organizationImage && !imageFile) {
        // Clean up any existing blob URL before setting a server URL
        if (imageBlobUrlRef.current) {
          URL.revokeObjectURL(imageBlobUrlRef.current);
          imageBlobUrlRef.current = null;
        }
        const fullImageUrl = getImageUrl(org.organizationImage);
        // Always update imagePreview when org data loads, even if it's the same
        setImagePreview(fullImageUrl);
      } else if (!org.organizationImage && !imageFile) {
        // Clear preview if there's no image file selected and no org image
        if (imageBlobUrlRef.current) {
          URL.revokeObjectURL(imageBlobUrlRef.current);
          imageBlobUrlRef.current = null;
        }
        setImagePreview('');
      }

      // Always update form data when organization data loads (but preserve user input in edit mode)
      // Get budget value - check multiple possible field names
      const budgetValue = org.budgetRange || org.minProjectSize || (org as any).startingBudget || '';

      // Always update form data when organization data loads
      // This ensures all fields including image are populated on page reload
      setFormData((prev) => {
        // Only preserve user input if in edit mode AND form already has data
        if (isEditMode && prev.organizationName) {
          return {
            ...prev,
            // Still update image and budget even in edit mode if they're empty
            organizationImage: org.organizationImage || prev.organizationImage || '',
            startingBudget: prev.startingBudget || (budgetValue ? String(budgetValue) : ''),
          };
        }
        // Otherwise, update all fields with fresh data
        return {
          organizationName: org.organizationName || '',
          organizationDescription: org.organizationDescription || '',
          organizationContactEmail: org.organizationContactEmail || '',
          organizationCountry: org.organizationCountry || '',
          startingBudget: budgetValue ? String(budgetValue) : '',
          organizationCategories: (categories as string[]).flatMap((c) => oneOf(Category, c, [])),
          organizationSubCategories: (subCategories as string[]).flatMap((c) => oneOf(SubCategory, c, [])),
          organizationImage: org.organizationImage || '',
        };
      });

      // Clear imageFile when exiting edit mode
      if (!isEditMode) {
        setImageFile(null);
      }

      if (categories.length > 0 && !selectedCategory) {
        setSelectedCategory(categories[0]);
      }
    } else if (orgData && !orgData.getProviderOrganization) {
      // If no organization exists and not in edit mode, clear image preview
      if (!isEditMode && !imageFile) {
        setImagePreview('');
      }
    }
  }, [orgData, isEditMode, imageFile]);

  useEffect(() => {
    if (orgError) {
      console.error('Error loading organization:', orgError);
    }
  }, [orgError]);
}
