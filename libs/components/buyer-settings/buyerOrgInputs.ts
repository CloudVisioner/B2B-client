import React from 'react';

type BuyerOrgInputsProps =
  Record<'fileInputRef' | 'setLogoFile' | 'setLogoPreview', any>
  & { isEditMode: boolean; logoPreview: string };

export function buyerOrgInputs({ isEditMode, fileInputRef, logoPreview, setLogoFile, setLogoPreview }: BuyerOrgInputsProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'OR';
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode) return;
    const image = e.target.files?.[0];
    if (!image) return;
    if (!image.type.match(/^image\/(jpg|jpeg|png|webp)$/i)) {
      console.warn('Buyer org logo: invalid file type');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      console.warn('Buyer org logo: file too large');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(image);
    const previewUrl = URL.createObjectURL(image);
    setLogoPreview(previewUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return {
    getInitials,
    handleLogoSelect,
  };
}
