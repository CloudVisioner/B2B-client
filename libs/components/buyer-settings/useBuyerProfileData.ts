import { useMutation, useQuery } from '@apollo/client';
import { GET_MY_PROFILE } from '../../../apollo/user/query';
import { isLoggedIn, updateUserInfo } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { clampUserDescription, clampUserNick } from '../../utils/profileLimits';
import { UPDATE_MY_PROFILE } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { tr } from '../../i18n';

type UseBuyerProfileDataProps =
  Record<
    'setFormData' | 'imageBlobUrlRef' | 'setImagePreview' | 'setShowSuccessMessage' | 'setIsEditMode'
    | 'setImageFile' | 'passwordTimeoutRef',
    any>
  & {
    validUserId: string | null; isEditMode: boolean; imageFile: File | null;
    getImageUrl: (imagePath: string | null | undefined) => string;
  };

type UseBuyerProfileQueryArgs = Pick<UseBuyerProfileDataProps, 'validUserId' | 'isEditMode' | 'imageFile' | 'setFormData' | 'imageBlobUrlRef' | 'setImagePreview' | 'getImageUrl'>;

function useBuyerProfileQuery({ validUserId, isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl }: UseBuyerProfileQueryArgs) {
  const { data: profileData, loading: profileLoading, refetch: refetchProfile } = useQuery(GET_MY_PROFILE, {
    skip: !isLoggedIn() || !validUserId,
    variables: { userId: validUserId || '' },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    notifyOnNetworkStatusChange: false,
    onCompleted: (data) => {
      if (data?.getUser && !isEditMode && !imageFile) {
        const user = data.getUser;
        setFormData({
          userNick: clampUserNick(user.userNick || ''),
          userEmail: user.userEmail || '',
          userPhone: user.userPhone || '',
          userDescription: clampUserDescription(user.userDescription || ''),
          userImage: user.userImage || '',
        });
        if (user.userImage) {
          // Revoke any blob URL before switching to server URL
          if (imageBlobUrlRef.current) {
            URL.revokeObjectURL(imageBlobUrlRef.current);
            imageBlobUrlRef.current = null;
          }
          setImagePreview(getImageUrl(user.userImage));
        } else {
          setImagePreview('');
        }
      }
    },
  });

  return { refetchProfile, profileData, profileLoading };
}

export function useBuyerProfileData({ validUserId, isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl, setShowSuccessMessage, setIsEditMode, setImageFile, passwordTimeoutRef }: UseBuyerProfileDataProps) {
  const { refetchProfile, profileData, profileLoading } = useBuyerProfileQuery({ validUserId, isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl });

  // NOTE: Removed redundant useEffect that duplicated onCompleted logic above.
  // The onCompleted callback already handles populating formData and imagePreview
  // when profileData loads. Having both caused double state updates.

  const [updateProfile, { loading: isUpdatingProfile }] = useMutation(UPDATE_MY_PROFILE, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_MY_PROFILE,
        variables: { userId: validUserId || '' },
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: async (data) => {
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setImageFile(null);

      // Update userVar with new profile data including image
      if (data?.updateUser) {
        const updatedUser = data.updateUser;
        const currentUserData = userVar();

        // Update userVar with new data, preserving existing fields
        userVar({
          ...currentUserData,
          userNick: updatedUser.userNick || currentUserData.userNick,
          userEmail: updatedUser.userEmail || currentUserData.userEmail,
          userPhone: updatedUser.userPhone || currentUserData.userPhone,
          userImage: updatedUser.userImage || currentUserData.userImage,
          userDescription: updatedUser.userDescription || currentUserData.userDescription,
          accessToken: updatedUser.accessToken || currentUserData.accessToken,
        });

        // Also update JWT token if new one is provided
        if (updatedUser.accessToken) {
          updateUserInfo(updatedUser.accessToken);
        }
      }

      // Refetch profile to ensure data is up to date
      await refetchProfile();

      if (passwordTimeoutRef.current) clearTimeout(passwordTimeoutRef.current);
      passwordTimeoutRef.current = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    },
    onError: (error: any) => {
      console.error('Error updating profile:', error);
      const text =
        error?.graphQLErrors?.map((e: { message: string }) => e.message).join(' ') ||
        error?.message ||
        tr('Failed to update profile. Please try again.');
      alert(text);
    },
  });

  return { profileData, updateProfile, profileLoading, refetchProfile, isUpdatingProfile };
}
