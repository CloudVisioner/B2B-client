import { nameProblem } from '../../utils/name';
import { uploadOrganizationImage } from '../../utils/uploadOrganizationImage';

export function buyerOrgSave({ isCreating, formData, logoFile, setIsUploadingLogo, setFormData, setLogoPreview, getImageUrl, setLogoFile, orgExistedBeforeSaveRef, organizationExists, createOrg }: {
  isCreating: boolean;
  formData: { orgName: string; industry: string; location: string; description: string; logoUrl: string; };
  logoFile: File | null;
  setIsUploadingLogo: any;
  setFormData: any;
  setLogoPreview: any;
  getImageUrl: (imagePath: string | null | undefined) => string;
  setLogoFile: any;
  orgExistedBeforeSaveRef: any;
  organizationExists: any;
  createOrg: any;
}) {
  const handleSave = async () => {
    if (isCreating) return;
    if (!formData.orgName || !formData.industry || !formData.location || !formData.description?.trim()) {
      console.warn('Buyer org save: missing required fields');
      return;
    }
    if (nameProblem(formData.orgName)) return; // shown under the field

    try {
      /** Same as provider settings: multipart upload returns a string path/URL only (never send `File` to the mutation). */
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

      orgExistedBeforeSaveRef.current = !!organizationExists;
      await createOrg({
        variables: { input },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  return {
    handleSave,
  };
}
