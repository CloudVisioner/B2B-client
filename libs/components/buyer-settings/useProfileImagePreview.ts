import { useEffect } from 'react';
import { GRAPHQL_URL } from '@/config/urls';
import { getJwtToken, decodeJWT } from '../../auth';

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

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL (same logic as dashboard Header)
    const apiUrl =
      GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  // Get userId from multiple sources - userVar or JWT token
  const getUserIdFromToken = (): string | null => {
    const token = getJwtToken();
    if (token) {
      try {
        const claims = decodeJWT(token);
        return claims?._id || claims?.userId || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  const userIdFromVar = currentUser?._id && currentUser._id.trim() && currentUser._id.length === 24 ? currentUser._id : null;
  const userIdFromToken = getUserIdFromToken();
  const validUserId = userIdFromVar || (userIdFromToken && userIdFromToken.trim() && userIdFromToken.length === 24 ? userIdFromToken : null);

  return {
    validUserId,
    getImageUrl,
  };
}
