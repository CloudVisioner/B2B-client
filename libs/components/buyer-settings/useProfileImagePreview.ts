import { useEffect } from 'react';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';
import { getUserIdFromToken } from '@/libs/utils/userIdFromToken';

export function useProfileImagePreview({ passwordTimeoutRef, imageBlobUrlRef, currentUser }: {
  passwordTimeoutRef: any;
  imageBlobUrlRef: any;
  currentUser: any;
}) {
  useEffect(() => {
    return () => {
      if (passwordTimeoutRef.current) {
        clearTimeout(passwordTimeoutRef.current);
        passwordTimeoutRef.current = null;
      }
      // Revoke any outstanding blob URL on unmount
      if (imageBlobUrlRef.current) {
        URL.revokeObjectURL(imageBlobUrlRef.current);
        imageBlobUrlRef.current = null;
      }
    };
  }, []);

  // Get userId from multiple sources - userVar or JWT token

  const userIdFromVar = currentUser?._id && currentUser._id.trim() && currentUser._id.length === 24 ? currentUser._id : null;
  const userIdFromToken = getUserIdFromToken();
  const validUserId = userIdFromVar || (userIdFromToken && userIdFromToken.trim() && userIdFromToken.length === 24 ? userIdFromToken : null);

  return {
    validUserId,
    getImageUrl,
  };
}
