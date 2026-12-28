import { useState, useRef } from 'react';
import { Category, SubCategory } from '../../../graphql/schema.generated';

export function useOrganizationForm() {
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [formData, setFormData] = useState({
    organizationName: '',
    organizationDescription: '',
    organizationContactEmail: '',
    organizationCountry: '',
    startingBudget: '',
    organizationCategories: [] as Category[],
    organizationSubCategories: [] as SubCategory[],
    organizationImage: '',
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const imageBlobUrlRef = useRef<string | null>(null);

  return {
    setShowSuccessMessage,
    setIsEditMode,
    setIsCreated,
    successTimeoutRef,
    imageBlobUrlRef,
    imageFile,
    setImagePreview,
    setFormData,
    isEditMode,
    setImageFile,
    selectedCategory,
    setSelectedCategory,
    formData,
    fileInputRef,
    setIsUploadingImage,
    showSuccessMessage,
    isCreated,
    imagePreview,
    isUploadingImage,
  };
}
