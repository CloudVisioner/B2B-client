import { useState, useRef } from 'react';

export function useBuyerProfileForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    userNick: '',
    userEmail: '',
    userPhone: '',
    userDescription: '',
    userImage: '',
  });

  // Ref to track the latest blob URL for cleanup on unmount
  const imageBlobUrlRef = useRef<string | null>(null);

  return {
    passwordTimeoutRef,
    imageBlobUrlRef,
    isEditMode,
    imageFile,
    setFormData,
    setImagePreview,
    setShowSuccessMessage,
    setIsEditMode,
    setImageFile,
    fileInputRef,
    formData,
    setIsUploadingImage,
    showSuccessMessage,
    imagePreview,
    isUploadingImage,
  };
}
