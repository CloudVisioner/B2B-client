import { tr } from '../../../i18n';
import React from 'react';

export function articleInputHandlers({ setIsUploadingCoverImage, uploadImage, setArticleCoverImage, setArticleCoverImageFile, tagInput, tagsList, setTagsList, setArticleTags, setTagInput }: {
  setIsUploadingCoverImage: any;
  uploadImage: any;
  setArticleCoverImage: any;
  setArticleCoverImageFile: any;
  tagInput: string;
  tagsList: string[];
  setTagsList: any;
  setArticleTags: any;
  setTagInput: any;
}) {
  const handleCoverImageUpload = async (file: File) => {
    if (!file) return;

    setIsUploadingCoverImage(true);
    try {
      const result = await uploadImage({
        variables: {
          file,
          target: 'articles',
        },
      });

      if (result.data?.imageUploader) {
        setArticleCoverImage(result.data.imageUploader);
        setArticleCoverImageFile(null);
        alert(tr('Cover image uploaded successfully'));
      }
    } catch (error: any) {
      alert(tr('Error uploading image: {value}', { value: error.message || tr('Failed to upload') }));
    } finally {
      setIsUploadingCoverImage(false);
    }
  };

  const handleCoverImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setArticleCoverImageFile(file);
      handleCoverImageUpload(file);
    }
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tagsList.includes(trimmedTag)) {
      const newTags = [...tagsList, trimmedTag];
      setTagsList(newTags);
      setArticleTags(newTags.join(', '));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tagsList.filter(tag => tag !== tagToRemove);
    setTagsList(newTags);
    setArticleTags(newTags.join(', '));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return {
    handleCoverImageFileChange,
    handleTagInputKeyDown,
    handleAddTag,
    handleRemoveTag,
  };
}
