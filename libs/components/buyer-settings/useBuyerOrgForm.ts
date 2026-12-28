import { useState, useRef } from 'react';

export function useBuyerOrgForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orgExistedBeforeSaveRef = useRef(false);
  const [formData, setFormData] = useState({
    orgName: '',
    industry: '',
    location: '',
    description: '',
    logoUrl: '',
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);

  return {
    successTimeoutRef,
    isEditMode,
    logoFile,
    setFormData,
    logoPreview,
    setLogoPreview,
    setShowSuccessMessage,
    setIsCreated,
    orgExistedBeforeSaveRef,
    setIsEditMode,
    setLogoFile,
    formData,
    setIsUploadingLogo,
    fileInputRef,
    showSuccessMessage,
    isCreated,
    isUploadingLogo,
  };
}
