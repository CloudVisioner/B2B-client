import { PROFILE_USER_DESCRIPTION_MAX, PROFILE_USER_NICK_MAX } from '../../utils/profileLimits';
import React from 'react';
import { tr, msg } from '../../i18n';
import { getJwtToken } from '../../auth';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';

type ProfileImageActionsProps =
  Record<'setFormData' | 'imageBlobUrlRef' | 'setImageFile' | 'setImagePreview' | 'fileInputRef', any>
  & { isEditMode: boolean };

export function profileImageActions({ isEditMode, setFormData, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef }: ProfileImageActionsProps) {
  const handleInputChange = (field: string, value: string) => {
    if (!isEditMode) return;
    let next = value;
    if (field === 'userNick') next = value.slice(0, PROFILE_USER_NICK_MAX);
    if (field === 'userDescription') next = value.slice(0, PROFILE_USER_DESCRIPTION_MAX);
    setFormData((prev) => ({ ...prev, [field]: next }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode) return;
    const image = e.target.files?.[0];
    if (!image) return;
    if (!image.type.match(/^image\/(jpg|jpeg|png|webp)$/i)) {
      alert(tr('Please upload a valid image file (JPG, PNG, or WebP)'));
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      alert(tr('Image size must be less than 5MB'));
      return;
    }
    // Revoke previous blob URL to prevent memory leak
    if (imageBlobUrlRef.current) {
      URL.revokeObjectURL(imageBlobUrlRef.current);
      imageBlobUrlRef.current = null;
    }
    setImageFile(image);
    const previewUrl = URL.createObjectURL(image);
    imageBlobUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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
      throw new Error(result.errors[0]?.message || msg('Upload failed'));
    }
    const uploadedUrl = result.data?.imageUploader;
    if (!uploadedUrl) {
      throw new Error(msg('No URL returned from upload'));
    }
    return uploadedUrl;
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return { uploadImageToBackend, getInitials, handleImageSelect, handleInputChange };
}
