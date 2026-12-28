import { tr } from '../../i18n';
import { clampUserDescription, clampUserNick, getUserNickValidationError } from '../../utils/profileLimits';
import { getUserIdFromToken } from '@/libs/utils/userIdFromToken';

type ProfileSaveActionsProps =
  Record<
    'profileData' | 'currentUser' | 'setIsUploadingImage' | 'updateProfile' | 'imageBlobUrlRef' | 'setImageFile'
    | 'setImagePreview' | 'setFormData',
    any>
  & {
    formData: { userNick: string; userEmail: string; userPhone: string; userDescription: string; userImage: string; };
    imageFile: File | null; uploadImageToBackend: (file: File) => Promise<string>; isEditMode: boolean;
  };

export function profileSaveActions({ formData, profileData, currentUser, imageFile, setIsUploadingImage, uploadImageToBackend, updateProfile, isEditMode, imageBlobUrlRef, setImageFile, setImagePreview, setFormData }: ProfileSaveActionsProps) {
  const handleSave = async () => {
    if (!formData.userNick || !formData.userEmail) {
      alert(tr('Please fill in all required fields (Display Name, Email).'));
      return;
    }

    const nickErr = getUserNickValidationError(formData.userNick);
    if (nickErr) {
      alert(nickErr);
      return;
    }

    // Get user ID from multiple sources as fallback

    const userIdToSave = profileData?.getUser?._id || 
                         currentUser?._id || 
                         getUserIdFromToken();

    if (!userIdToSave) {
      console.error('User ID not found:', { 
        profileData: profileData?.getUser?._id,
        currentUser: currentUser?._id,
        currentUserFull: currentUser 
      });
      alert(tr('User ID not found. Please refresh the page and try again.'));
      return;
    }

    try {
      let imageUrl = formData.userImage;
      if (imageFile) {
        setIsUploadingImage(true);
        try {
          imageUrl = await uploadImageToBackend(imageFile);
        } catch (error: any) {
          console.error('Error uploading image:', error);
          alert(tr('Failed to upload image: {value}', { value: error.message || tr('Please try again') }));
          setIsUploadingImage(false);
          return;
        } finally {
          setIsUploadingImage(false);
        }
      }

      const nick = clampUserNick(formData.userNick);
      const bio = clampUserDescription(formData.userDescription);

      const updateInput: any = {
        _id: userIdToSave,
        userNick: nick,
        userEmail: formData.userEmail.trim(),
      };

      if (formData.userPhone.trim()) {
        updateInput.userPhone = formData.userPhone.trim();
      }

      if (bio.length > 0) {
        updateInput.userDescription = bio;
      }

      if (imageUrl) {
        updateInput.userImage = imageUrl;
      }

      await updateProfile({
        variables: { input: updateInput },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  const handleRemoveImage = () => {
    if (!isEditMode) return;
    if (imageBlobUrlRef.current) {
      URL.revokeObjectURL(imageBlobUrlRef.current);
      imageBlobUrlRef.current = null;
    }
    setImageFile(null);
    setImagePreview('');
    setFormData((prev) => ({ ...prev, userImage: '' }));
  };

  return {
    handleRemoveImage,
    handleSave,
  };
}
