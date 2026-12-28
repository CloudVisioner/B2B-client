import { useState, useRef } from 'react';
import { Category, SubCategory } from '../../graphql/schema.generated';

export function useProviderOrgState() {
  const isMountedRef = useRef(false);
  const imageBlobUrlRef = useRef<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const [formData, setFormData] = useState({
    organizationName: '',
    organizationDescription: '',
    organizationContactEmail: '',
    organizationCountry: '',
    organizationCategories: [] as Category[],
    organizationSubCategories: [] as SubCategory[],
    organizationImage: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return {
    isMountedRef,
    imageBlobUrlRef,
    imageFile,
    setImagePreview,
    isEditMode,
    setFormData,
    setImageFile,
    setSelectedCategory,
    setIsEditMode,
    setShowSuccessMessage,
    formData,
    selectedCategory,
    fileInputRef,
    setIsUploadingImage,
    showSuccessMessage,
    imagePreview,
    isUploadingImage,
  };
}
