import { useState, useRef } from 'react';

export function useProfileForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageBlobUrlRef = useRef<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    providerFullName: '',
    providerDisplayName: '',
    providerEmail: '',
    providerPhone: '',
    userImage: '',
  });

  return {
    isEditMode,
    imageFile,
    setFormData,
    imageBlobUrlRef,
    setImagePreview,
    passwordTimeoutRef,
    setImageFile,
    fileInputRef,
    formData,
    setIsUploadingImage,
    setShowSuccessMessage,
    setIsEditMode,
    showSuccessMessage,
    imagePreview,
    isUploadingImage,
  };
}
