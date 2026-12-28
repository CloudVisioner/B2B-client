import { tr } from '../../i18n';
import { nameProblem } from '../../utils/name';
import { ProviderOrganizationInput, UpdateProviderOrganizationInput } from '../../graphql/schema.generated';
import { uploadProviderOrganizationImage as uploadImageToBackend } from '@/libs/utils/uploadProviderOrganizationImage';

type ProviderOrgSaveProps =
  Record<
    'formData' | 'isMountedRef' | 'setIsUploadingImage' | 'setFormData' | 'imageBlobUrlRef' | 'setImagePreview'
    | 'setImageFile' | 'orgData' | 'updateOrg' | 'createOrg',
    any>
  & { imageFile: File | null; organizationExists: boolean };

export function providerOrgSave({ formData, imageFile, isMountedRef, setIsUploadingImage, setFormData, imageBlobUrlRef, setImagePreview, setImageFile, organizationExists, orgData, updateOrg, createOrg }: ProviderOrgSaveProps) {

  const handleSave = async () => {
    if (!formData.organizationName.trim()) {
      alert(tr('Please fill in the organization name (required).'));
      return;
    }
    const nameErr = nameProblem(formData.organizationName);
    if (nameErr) {
      alert(nameErr);
      return;
    }

    try {
      // Upload image first if a new image was selected
      let imageUrl = formData.organizationImage;
      if (imageFile) {
        if (isMountedRef.current) setIsUploadingImage(true);
        try {
          imageUrl = await uploadImageToBackend(imageFile);
          // Update formData with the new image URL
          if (isMountedRef.current) setFormData((prev) => ({ ...prev, organizationImage: imageUrl }));
          // Update preview to show the uploaded image URL (not blob)
          if (imageBlobUrlRef.current) {
            URL.revokeObjectURL(imageBlobUrlRef.current);
            imageBlobUrlRef.current = null;
          }
          if (isMountedRef.current) setImagePreview(imageUrl);
          // Clear the file since it's now uploaded
          if (isMountedRef.current) setImageFile(null);
        } catch (error: any) {
          console.error('Error uploading image:', error);
          alert(tr('Failed to upload image: {value}', { value: error.message || tr('Please try again') }));
          if (isMountedRef.current) setIsUploadingImage(false);
          return;
        } finally {
          if (isMountedRef.current) setIsUploadingImage(false);
        }
      }

      if (organizationExists) {
        const updateInput: UpdateProviderOrganizationInput = {
          organizationId: orgData.getProviderOrganization._id,
          organizationName: formData.organizationName.trim(),
        };

        if (formData.organizationDescription.trim()) {
          updateInput.organizationDescription = formData.organizationDescription.trim();
        }
        if (formData.organizationContactEmail.trim()) {
          updateInput.organizationContactEmail = formData.organizationContactEmail.trim();
        }
        if (formData.organizationCountry.trim()) {
          updateInput.organizationCountry = formData.organizationCountry.trim();
        }
        if (formData.organizationCategories.length > 0) {
          updateInput.organizationCategories = formData.organizationCategories;
        }
        if (formData.organizationSubCategories.length > 0) {
          updateInput.organizationSubCategories = formData.organizationSubCategories;
        }
        if (imageUrl) {
          updateInput.organizationImage = imageUrl;
        }

        await updateOrg({
          variables: { input: updateInput },
        });
      } else {
        const createInput: ProviderOrganizationInput = {
          organizationName: formData.organizationName.trim(),
        };

        if (formData.organizationDescription.trim()) {
          createInput.organizationDescription = formData.organizationDescription.trim();
        }
        if (formData.organizationContactEmail.trim()) {
          createInput.organizationContactEmail = formData.organizationContactEmail.trim();
        }
        if (formData.organizationCountry.trim()) {
          createInput.organizationCountry = formData.organizationCountry.trim();
        }
        if (formData.organizationCategories.length > 0) {
          createInput.organizationCategories = formData.organizationCategories;
        }
        if (formData.organizationSubCategories.length > 0) {
          createInput.organizationSubCategories = formData.organizationSubCategories;
        }
        if (imageUrl) {
          createInput.organizationImage = imageUrl;
        }

        await createOrg({
          variables: { input: createInput },
        });
      }
    } catch (error) {
      // Error handled in onError callback
    }
  };

  return {
    handleSave,
  };
}
