import { useMutation, useQuery } from '@apollo/client';
import { GET_MY_PROFILE_SELF } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { clampUserDescription, clampUserNick } from '../../utils/profileLimits';
import { UPDATE_PROVIDER_PROFILE, UPDATE_MY_PROFILE } from '../../../apollo/user/mutation';
import { tr } from '../../i18n';
import { useEffect } from 'react';

type UseProfileDataProps =
  Record<'setFormData' | 'imageBlobUrlRef' | 'setImagePreview' | 'passwordTimeoutRef', any>
  & {
    isEditMode: boolean; imageFile: File | null; getImageUrl: (imagePath: string | null | undefined) => string;
  };

function useProfileUpdateMutation({ passwordTimeoutRef, imageBlobUrlRef }: Pick<UseProfileDataProps, 'passwordTimeoutRef' | 'imageBlobUrlRef'>) {
  const [updateUserMutation] = useMutation(UPDATE_MY_PROFILE, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_MY_PROFILE_SELF }],
    awaitRefetchQueries: true,
    onError: (error: any) => {
      console.error('Error updating profile image:', error);
      const errorMessage =
        error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to update profile photo.');
      alert(errorMessage);
    },
  });

  // ========== LIFECYCLES ==========
  useEffect(() => {
    return () => {
      if (passwordTimeoutRef.current) {
        clearTimeout(passwordTimeoutRef.current);
        passwordTimeoutRef.current = null;
      }
      if (imageBlobUrlRef.current) {
        URL.revokeObjectURL(imageBlobUrlRef.current);
        imageBlobUrlRef.current = null;
      }
    };
  }, []);

  return { updateUserMutation };
}

export function useProfileData({ isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl, passwordTimeoutRef }: UseProfileDataProps) {
  // ========== APOLLO REQUESTS ==========
  const { data: profileData, loading: profileLoading, refetch: refetchProfile } = useQuery(GET_MY_PROFILE_SELF, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    notifyOnNetworkStatusChange: false,
    onCompleted: (data) => {
      if (data?.getMyProfile && !isEditMode && !imageFile) {
        const user = data.getMyProfile;
        setFormData({
          providerFullName: clampUserDescription(user.userDescription || ''),
          providerDisplayName: clampUserNick(user.userNick || ''),
          providerEmail: user.userEmail || '',
          providerPhone: user.userPhone || '',
          userImage: user.userImage || '',
        });
        if (user.userImage) {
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

  const [updateProviderProfileMutation, { loading: isUpdatingProfile }] = useMutation(UPDATE_PROVIDER_PROFILE, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_MY_PROFILE_SELF }],
    awaitRefetchQueries: true,
    onError: (error: any) => {
      console.error('Error updating provider profile:', error);
      const errorMessage =
        error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to update profile. Please try again.');
      alert(errorMessage);
    },
  });

  /** Avatar URL only — UpdateProviderProfileInput does not include image in this schema. */
  const { updateUserMutation } = useProfileUpdateMutation({ passwordTimeoutRef, imageBlobUrlRef });

  return { profileData, updateProviderProfileMutation, updateUserMutation, refetchProfile, isUpdatingProfile, profileLoading };
}
