import { useReactiveVar, useMutation, useQuery } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import React, { useState, useEffect, useRef } from 'react';
import { isLoggedIn, getJwtToken, updateUserInfo, decodeJWT } from '../../auth';
import { GRAPHQL_URL } from '@/config/urls';
import { GET_MY_PROFILE_SELF } from '../../../apollo/user/query';
import { getHeaders } from '../../../apollo/utils';
import { clampUserDescription, clampUserNick, getUserNickValidationError, PROFILE_USER_DESCRIPTION_MAX, PROFILE_USER_NICK_MAX } from '../../utils';
import { UPDATE_PROVIDER_PROFILE, UPDATE_MY_PROFILE } from '../../../apollo/user/mutation';
import { tr } from '../../i18n';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import NameInput from '../common/NameInput';
import NumericInput from '../common/NumericInput';
import { useProfileSave } from './hooks/useProfileSave';
import { useProfileInputs } from './hooks/useProfileInputs';
import { useProfileData } from './hooks/useProfileData';
import { useProfileIdentity } from './hooks/useProfileIdentity';
import { useProfileForm } from './hooks/useProfileForm';
import { ProfileFields } from './ProfileFields';
import { ProfilePhoto } from './ProfilePhoto';
import { ProfileCardHeader } from './ProfileCardHeader';

/* ═══════════════════════════════════════════════════════════
   Profile Tab
   ═══════════════════════════════════════════════════════════ */
export function ProfileTab() {
  // ========== HOOKS & STATE ==========
  const currentUser = useReactiveVar(userVar);
  const {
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
  } = useProfileForm();

  const {
    getImageUrl,
    validUserId,
    getUserIdFromToken,
  } = useProfileIdentity({ currentUser });
  
  const {
    profileData,
    updateProviderProfileMutation,
    updateUserMutation,
    refetchProfile,
    isUpdatingProfile,
    profileLoading,
  } = useProfileData({ isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl, passwordTimeoutRef });

  const {
    handleImageSelect,
    handleInputChange,
  } = useProfileInputs({ isEditMode, setFormData, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef });

  const {
    getInitials,
    handleSave,
  } = useProfileSave({ formData, imageFile, setIsUploadingImage, profileData, currentUser, validUserId, getUserIdFromToken, updateProviderProfileMutation, updateUserMutation, setFormData, setShowSuccessMessage, setIsEditMode, setImageFile, refetchProfile, passwordTimeoutRef });

  return (
    <div className="space-y-8">
            {showSuccessMessage && (
              <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
                <div className="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
                  <span translate="no" className="notranslate material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  <div>
                    <p className="font-bold text-sm">{tr('Success!')}</p>
              <p className="text-xs text-emerald-50">{tr('Profile updated successfully')}</p>
                  </div>
                  <button onClick={() => setShowSuccessMessage(false)} className="ml-auto text-white/80 hover:text-white">
                    <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
              <ProfileCardHeader isEditMode={isEditMode} setIsEditMode={setIsEditMode} refetchProfile={refetchProfile} />

              <div className="flex items-start gap-8">
                <ProfilePhoto
                  imagePreview={imagePreview}
                  isUploadingImage={isUploadingImage}
                  getInitials={getInitials}
                  formData={formData}
                  isEditMode={isEditMode}
                  fileInputRef={fileInputRef}
                  handleImageSelect={handleImageSelect}
                  imageFile={imageFile}
                />

                <ProfileFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
        </div>
      </div>

            {isEditMode && (
              <div className="flex justify-end">
                <button
                  onClick={handleSave}
            disabled={isUpdatingProfile || isUploadingImage || profileLoading || !formData.providerDisplayName || !formData.providerEmail}
                  className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
                >
            {isUpdatingProfile || isUploadingImage ? (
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
