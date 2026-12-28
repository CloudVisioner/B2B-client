import { useRouter } from 'next/router';
import React, { useState, useEffect, useRef } from 'react';
import { Category, SubCategory, ProviderOrganizationInput, UpdateProviderOrganizationInput } from '../../graphql/schema.generated';
import { useMutation, useQuery } from '@apollo/client';
import { GET_PROVIDER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn, getJwtToken } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { CREATE_PROVIDER_ORG_PROF, UPDATE_PROVIDER_ORG_PROF } from '../../../apollo/user/mutation';
import { tr } from '../../i18n';
import { oneOf } from '../../graphql/oneOf';
import { SUBCATEGORIES } from './subcategories';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import { nameProblem } from '../../utils/name';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';
import NameInput from '../common/NameInput';
import NumericInput from '../common/NumericInput';
import { CATEGORIES } from '../../categories';
import { useOrganizationSave } from './hooks/useOrganizationSave';
import { useOrganizationInputs } from './hooks/useOrganizationInputs';
import { useOrganizationSync } from './hooks/useOrganizationSync';
import { useOrganizationApi } from './hooks/useOrganizationApi';
import { useOrganizationForm } from './hooks/useOrganizationForm';
import { OrganizationCategoriesCard } from './OrganizationCategoriesCard';
import { OrganizationFields } from './OrganizationFields';
import { OrganizationLogo } from './OrganizationLogo';
import { OrganizationProfileCard } from './OrganizationProfileCard';

/* ═══════════════════════════════════════════════════════════
   Organization Tab
   ═══════════════════════════════════════════════════════════ */
export function OrganizationTab() {
  // ========== HOOKS & STATE ==========
  const router = useRouter();
  const {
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
  } = useOrganizationForm();

  const {
    orgData,
    orgError,
    organizationExists,
    updateOrg,
    createOrg,
    refetch,
    isSaving,
    orgLoading,
  } = useOrganizationApi({ setShowSuccessMessage, setIsEditMode, setIsCreated, successTimeoutRef });

  const {
    getImageUrl,
    handleImageSelect,
    handleInputChange,
    handleCategoryToggle,
    handleSubCategoryToggle,
  } = useOrganizationInputs({ isEditMode, setFormData, formData, selectedCategory, setSelectedCategory, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef });

  useOrganizationSync({ successTimeoutRef, imageBlobUrlRef, orgData, imageFile, getImageUrl, setImagePreview, setFormData, isEditMode, setImageFile, selectedCategory, setSelectedCategory, orgError });

  const {
    handleSave,
  } = useOrganizationSave({ formData, imageFile, setIsUploadingImage, setFormData, setImagePreview, setImageFile, organizationExists, orgData, updateOrg, createOrg });

  // ========== CONDITIONAL RENDERING ==========
  if (!organizationExists && !isEditMode) {
    return (
      <div className="space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">{tr('You haven\'t created your provider organization yet.')}</p>
          <button
            onClick={() => setIsEditMode(true)}
            className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all"
          >
            {tr('Create Organization')}
          </button>
        </div>
      </div>
    );
  }

  // ========== RENDER ==========
  return (
    <div className="space-y-8">
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
          <div className="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
            <span translate="no" className="notranslate material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <div>
              <p className="font-bold text-sm">{tr('Success!')}</p>
              <p className="text-xs text-emerald-50">
                {isCreated ? tr('Organization created successfully') : tr('Organization updated successfully')}
              </p>
            </div>
            <button onClick={() => setShowSuccessMessage(false)} className="ml-auto text-white/80 hover:text-white">
              <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}

      {/* First Card: Organization Profile */}
      <OrganizationProfileCard
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        refetch={refetch}
        imagePreview={imagePreview}
        formData={formData}
        getImageUrl={getImageUrl}
        isUploadingImage={isUploadingImage}
        fileInputRef={fileInputRef}
        handleImageSelect={handleImageSelect}
        imageFile={imageFile}
        handleInputChange={handleInputChange}
      />

      {/* Second Card: Categories & Subcategories */}
      <OrganizationCategoriesCard
        handleCategoryToggle={handleCategoryToggle}
        isEditMode={isEditMode}
        formData={formData}
        handleSubCategoryToggle={handleSubCategoryToggle}
      />

      {isEditMode && (
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving || isUploadingImage || orgLoading || !formData.organizationName.trim()}
            className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
          >
            {isSaving || isUploadingImage ? (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
                {isUploadingImage ? tr('Uploading Image...') : tr('Saving...')}
              </>
            ) : (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-lg">save</span>
                {tr('Save Changes')}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
