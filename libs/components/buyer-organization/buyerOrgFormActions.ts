import { nameProblem } from '../../utils/name';
import { uploadOrganizationImage } from '../../utils/uploadOrganizationImage';
import React from 'react';

type BuyerOrgFormActionsProps =
  Record<
    'setFormData' | 'setIsSaved' | 'orgData' | 'setLogoPreview' | 'setLogoFile' | 'setIsEditMode'
    | 'setIsUploadingLogo' | 'createOrg' | 'fileInputRef',
    any>
  & {
    isEditMode: boolean; logoPreview: string; getImageUrl: (imagePath: string | null | undefined) => string;
    isCreating: boolean;
    formData: { orgName: string; industry: string; location: string; description: string; logoUrl: string; };
    logoFile: File | null;
  };

type BuyerOrgLogoHandlersArgs = Pick<BuyerOrgFormActionsProps, 'isEditMode' | 'fileInputRef' | 'logoPreview' | 'setLogoFile' | 'setLogoPreview' | 'setIsSaved'>;

function buyerOrgLogoHandlers({ isEditMode, fileInputRef, logoPreview, setLogoFile, setLogoPreview, setIsSaved }: BuyerOrgLogoHandlersArgs) {
  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'OR';

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode) return;
    const image = e.target.files?.[0];
    if (!image) return;

    if (!image.type.match(/^image\/(jpg|jpeg|png|webp)$/i)) {
      console.warn('Buyer org logo: invalid file type');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      console.warn('Buyer org logo: file too large');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoFile(image);
    const previewUrl = URL.createObjectURL(image);
    setLogoPreview(previewUrl);
    setIsSaved(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return { getInitials, handleLogoSelect };
}

export function buyerOrgFormActions({ isEditMode, setFormData, setIsSaved, orgData, logoPreview, getImageUrl, setLogoPreview, setLogoFile, setIsEditMode, isCreating, formData, logoFile, setIsUploadingLogo, createOrg, fileInputRef }: BuyerOrgFormActionsProps) {
  const handleInputChange = (field: string, value: string) => {
    if (!isEditMode) return;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleEditToggle = () => {
    if (isEditMode && orgData?.getBuyerOrganization) {
      const org = orgData.getBuyerOrganization;
      // organizationImage is now a string, not an array
      // ✅ Safety check: ensure it's always a string, even if backend returns array
      let logoUrl = '';
      if (Array.isArray(org.organizationImage)) {
        logoUrl = org.organizationImage[0] || '';
      } else {
        logoUrl = org.organizationImage || '';
      }
      setFormData({
        orgName: org.organizationName || '',
        industry: org.organizationIndustry || '',
        location: org.organizationLocation || org.organizationCountry || '',
        description: org.organizationDescription || '',
        logoUrl: logoUrl,
      });
      if (logoPreview && logoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(logoPreview);
      }
      const fullImageUrl = getImageUrl(logoUrl);
      setLogoPreview(fullImageUrl);
      setLogoFile(null);
    }
    setIsEditMode(!isEditMode);
    setIsSaved(false);
  };

  const handleSave = async () => {
    if (isCreating) return;
    if (!formData.orgName || !formData.industry || !formData.location || !formData.description) {
      console.warn('Buyer org save: missing required fields');
      return;
    }
    if (nameProblem(formData.orgName)) return; // shown under the field

    try {
      /** Same as provider settings: upload returns string path/URL; mutation receives that string only. */
      let organizationImageUrlFromUpload: string | undefined;

      if (logoFile) {
        setIsUploadingLogo(true);
        try {
          const uploaded = await uploadOrganizationImage(logoFile);
          const urlString = typeof uploaded === 'string' ? uploaded.trim() : '';
          if (!urlString) {
            console.error('Buyer org logo upload: empty URL from server');
            return;
          }
          organizationImageUrlFromUpload = urlString;
          setFormData((prev) => ({ ...prev, logoUrl: urlString }));
          setLogoPreview(getImageUrl(urlString));
          setLogoFile(null);
        } catch (error: unknown) {
          console.error('Error uploading buyer organization logo:', error);
          return;
        } finally {
          setIsUploadingLogo(false);
        }
      }

      const locationValue = formData.location.trim();
      const input: {
        organizationName: string;
        organizationIndustry: string;
        organizationLocation: string;
        organizationDescription: string;
        organizationImage?: string;
      } = {
        organizationName: formData.orgName.trim(),
        organizationIndustry: formData.industry,
        organizationLocation: locationValue,
        organizationDescription: formData.description.trim(),
      };

      if (organizationImageUrlFromUpload) {
        input.organizationImage = organizationImageUrlFromUpload;
      }

      await createOrg({
        variables: { input },
      });
    } catch {
      // handled in onError
    }
  };

  const { getInitials, handleLogoSelect } = buyerOrgLogoHandlers({ isEditMode, fileInputRef, logoPreview, setLogoFile, setLogoPreview, setIsSaved });

  return { handleEditToggle, getInitials, handleLogoSelect, handleInputChange, handleSave };
}
