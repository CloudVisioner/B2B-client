import { getJwtToken, updateUserInfo } from '../../auth';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import { tr } from '../../i18n';
import { clampUserDescription, clampUserNick, getUserNickValidationError } from '../../utils/profileLimits';
import { userVar } from '../../../apollo/store';

type ProfileSaveProps =
  Record<
    'setIsUploadingImage' | 'profileData' | 'currentUser' | 'updateProviderProfileMutation'
    | 'updateUserMutation' | 'setFormData' | 'setShowSuccessMessage' | 'setIsEditMode' | 'setImageFile'
    | 'refetchProfile' | 'passwordTimeoutRef',
    any>
  & {
    formData: { providerFullName: string; providerDisplayName: string; providerEmail: string; providerPhone: string; userImage: string; };
    imageFile: File | null; validUserId: string | null; getUserIdFromToken: () => string | null;
  };

export function profileSave({ formData, imageFile, setIsUploadingImage, profileData, currentUser, validUserId, getUserIdFromToken, updateProviderProfileMutation, updateUserMutation, setFormData, setShowSuccessMessage, setIsEditMode, setImageFile, refetchProfile, passwordTimeoutRef }: ProfileSaveProps) {
  const uploadImageToBackend = async (file: File): Promise<string> => {
    const formData = new FormData();
    const token = getJwtToken();
    const apiUrl = GRAPHQL_URL;
    formData.append('operations', JSON.stringify({
      query: `mutation UploadProfileImage($file: Upload!, $target: String!) {
        imageUploader(file: $file, target: $target)
      }`,
      variables: { file: null, target: 'user' }
    }));
    formData.append('map', JSON.stringify({ '0': ['variables.file'] }));
    formData.append('0', file);
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'apollo-require-preflight': 'true',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    if (!response.ok) {
      throw new Error(await getUploadErrorMessage(response));
    }
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0]?.message || tr('Upload failed'));
    }
    const uploadedUrl = result.data?.imageUploader;
    if (!uploadedUrl) {
      throw new Error('No URL returned from upload');
    }
    return uploadedUrl;
  };

  const getInitials = (name: string) => {
    if (!name) return 'P';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'P';
  };

  const handleSave = async () => {
    if (!formData.providerDisplayName || !formData.providerEmail) {
      alert(tr('Please fill in all required fields (Display Name, Email).'));
      return;
    }

    const nickErr = getUserNickValidationError(formData.providerDisplayName);
    if (nickErr) {
      alert(nickErr);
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

      const userIdToSave =
        profileData?.getMyProfile?._id || currentUser?._id || validUserId || getUserIdFromToken();

      if (!userIdToSave) {
        alert(tr('User ID not found. Please refresh the page and try again.'));
        return;
      }

      const nick = clampUserNick(formData.providerDisplayName);
      const bio = clampUserDescription(formData.providerFullName);

      const providerInput: {
        providerDisplayName: string;
        providerEmail: string;
        providerFullName?: string;
        providerPhone?: string;
      } = {
        providerDisplayName: nick,
        providerEmail: formData.providerEmail.trim(),
      };
      if (bio.length > 0) {
        providerInput.providerFullName = bio;
      }
      const phone = formData.providerPhone.trim();
      if (phone) {
        providerInput.providerPhone = phone;
      }

      const { data: profResult } = await updateProviderProfileMutation({
        variables: { input: providerInput },
      });

      const updated = profResult?.updateProviderProfile;
      if (updated) {
        const currentUserData = userVar();
        userVar({
          ...currentUserData,
          userNick: updated.userNick ?? currentUserData.userNick,
          userEmail: updated.userEmail ?? currentUserData.userEmail,
          userPhone: updated.userPhone ?? currentUserData.userPhone,
          userDescription: updated.userDescription ?? currentUserData.userDescription,
        });
      }

      const prevImage = profileData?.getMyProfile?.userImage;
      const normalizedNew =
        imageUrl && !String(imageUrl).startsWith('data:') ? imageUrl : '';
      const imageDirty = !!imageFile || (normalizedNew && normalizedNew !== prevImage);

      if (imageDirty && normalizedNew && userIdToSave) {
        const { data: imgResult } = await updateUserMutation({
          variables: {
            input: {
              _id: userIdToSave,
              userImage: normalizedNew,
            },
          },
        });
        const imgUser = imgResult?.updateUser;
        if (imgUser?.userImage) {
          const cur = userVar();
          userVar({ ...cur, userImage: imgUser.userImage });
        }
        if (imgUser?.accessToken) {
          updateUserInfo(imgUser.accessToken);
        }
      }

      setFormData((prev) => ({ ...prev, userImage: normalizedNew || prev.userImage }));
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setImageFile(null);
      await refetchProfile();

      if (passwordTimeoutRef.current) clearTimeout(passwordTimeoutRef.current);
      passwordTimeoutRef.current = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    } catch (error) {
      console.error('Profile save failed:', error);
    }
  };

  return {
    getInitials,
    handleSave,
  };
}
