import { Category, SubCategory } from '../../../graphql/schema.generated';
import { SUBCATEGORIES } from '../subcategories';
import React from 'react';
import { tr } from '../../../i18n';
import { GRAPHQL_URL } from '@/config/urls';

export function useOrganizationInputs({ isEditMode, setFormData, formData, selectedCategory, setSelectedCategory, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef }: {
  isEditMode: boolean;
  setFormData: any;
  formData: any;
  selectedCategory: string;
  setSelectedCategory: any;
  imageBlobUrlRef: any;
  setImageFile: any;
  setImagePreview: any;
  fileInputRef: any;
}) {
  // ========== HANDLERS ==========
  const handleInputChange = (field: string, value: string | string[]) => {
    if (!isEditMode) return;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCategoryToggle = (category: Category) => {
    if (!isEditMode) return;
    const currentCategories = formData.organizationCategories;
    if (currentCategories.includes(category)) {
      handleInputChange('organizationCategories', currentCategories.filter((c) => c !== category));
      // Remove subcategories for this category
      const subCatsToRemove = SUBCATEGORIES[category]?.map((sc) => sc.value) || [];
      handleInputChange('organizationSubCategories', 
        formData.organizationSubCategories.filter((sc) => !subCatsToRemove.includes(sc))
      );
      if (selectedCategory === category) {
        setSelectedCategory('');
      }
    } else {
      handleInputChange('organizationCategories', [...currentCategories, category]);
      if (!selectedCategory) {
        setSelectedCategory(category);
      }
    }
  };

  const handleSubCategoryToggle = (subCategory: SubCategory) => {
    if (!isEditMode) return;
    const currentSubCategories = formData.organizationSubCategories;
    if (currentSubCategories.includes(subCategory)) {
      handleInputChange('organizationSubCategories', currentSubCategories.filter((sc) => sc !== subCategory));
    } else {
      handleInputChange('organizationSubCategories', [...currentSubCategories, subCategory]);
    }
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

  // ========== UTILITIES ==========
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  return {
    getImageUrl,
    handleImageSelect,
    handleInputChange,
    handleCategoryToggle,
    handleSubCategoryToggle,
  };
}
