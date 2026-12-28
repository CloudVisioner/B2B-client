import { PROFILE_USER_DESCRIPTION_MAX, PROFILE_USER_NICK_MAX } from '../../utils/profileLimits';
import React from 'react';
import { tr } from '../../i18n';

type ProfileInputHandlersProps =
  Record<'setFormData' | 'imageBlobUrlRef' | 'setImageFile' | 'setImagePreview' | 'fileInputRef', any>
  & { isEditMode: boolean };

export function profileInputHandlers({ isEditMode, setFormData, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef }: ProfileInputHandlersProps) {
  // ========== HANDLERS ==========
  const handleInputChange = (field: string, value: string) => {
    if (!isEditMode) return;
    let next = value;
    if (field === 'providerDisplayName') next = value.slice(0, PROFILE_USER_NICK_MAX);
    if (field === 'providerFullName') next = value.slice(0, PROFILE_USER_DESCRIPTION_MAX);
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
    // Clean up previous blob URL if exists
    if (imageBlobUrlRef.current) {
      URL.revokeObjectURL(imageBlobUrlRef.current);
    }
    setImageFile(image);
    const previewUrl = URL.createObjectURL(image);
    imageBlobUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return {
    handleImageSelect,
    handleInputChange,
  };
}
