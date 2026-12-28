import { Category, SubCategory } from '../../graphql/schema.generated';
import { SUBCATEGORIES } from '../provider-settings/subcategories';
import React from 'react';
import { tr } from '../../i18n';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

type ProviderOrgInputsProps =
  Record<'formData' | 'setSelectedCategory' | 'imageBlobUrlRef' | 'setImageFile' | 'setImagePreview' | 'fileInputRef', any>
  & {
    isEditMode: boolean; handleInputChange: (field: string, value: string | string[]) => void;
    selectedCategory: string;
  };

export function providerOrgInputs({ isEditMode, formData, handleInputChange, selectedCategory, setSelectedCategory, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef }: ProviderOrgInputsProps) {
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

  return { getImageUrl, handleImageSelect, handleCategoryToggle, handleSubCategoryToggle };
}
