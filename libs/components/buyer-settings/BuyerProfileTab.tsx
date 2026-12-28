import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import React from 'react';
import { tr } from '../../i18n';
import { profileSaveActions } from './profileSaveActions';
import { profileImageActions } from './profileImageActions';
import { useBuyerProfileData } from './useBuyerProfileData';
import { useProfileImagePreview } from './useProfileImagePreview';
import { useBuyerProfileForm } from './useBuyerProfileForm';
import { BuyerProfileCard } from './BuyerProfileCard';

function BuyerProfileSavedMessage({ setShowSuccessMessage }: Pick<ReturnType<typeof useBuyerProfileForm>, 'setShowSuccessMessage'>) {
  return (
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
  );
}

type BuyerProfilePhotoUploadProps = Pick<ReturnType<typeof useBuyerProfileForm>, 'isEditMode' | 'isUploadingImage' | 'formData'>
  & Pick<ReturnType<typeof profileSaveActions>, 'handleSave'>
  & Pick<ReturnType<typeof useBuyerProfileData>, 'isUpdatingProfile'>;

function BuyerProfilePhotoUpload({ isEditMode, handleSave, isUpdatingProfile, isUploadingImage, formData }: BuyerProfilePhotoUploadProps) {
  return (
    isEditMode && (
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isUpdatingProfile || isUploadingImage || !formData.userNick || !formData.userEmail}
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
    )
  );
}

/* ═══════════════════════════════════════════════════════════
   Profile Tab
   ═══════════════════════════════════════════════════════════ */
export function BuyerProfileTab() {
  const currentUser = useReactiveVar(userVar);
  const {
    passwordTimeoutRef, imageBlobUrlRef, isEditMode, imageFile, setFormData, setImagePreview, setShowSuccessMessage,
    setIsEditMode, setImageFile, fileInputRef, formData, setIsUploadingImage, showSuccessMessage, imagePreview,
    isUploadingImage,
  } = useBuyerProfileForm();

  const { validUserId, getImageUrl } = useProfileImagePreview({ passwordTimeoutRef, imageBlobUrlRef, currentUser });
  
  const { profileData, updateProfile, profileLoading, refetchProfile, isUpdatingProfile } = useBuyerProfileData({ validUserId, isEditMode, imageFile, setFormData, imageBlobUrlRef, setImagePreview, getImageUrl, setShowSuccessMessage, setIsEditMode, setImageFile, passwordTimeoutRef });

  const { uploadImageToBackend, getInitials, handleImageSelect, handleInputChange } = profileImageActions({ isEditMode, setFormData, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef });

  const { handleRemoveImage, handleSave } = profileSaveActions({ formData, profileData, currentUser, imageFile, setIsUploadingImage, uploadImageToBackend, updateProfile, isEditMode, imageBlobUrlRef, setImageFile, setImagePreview, setFormData });

  if (profileLoading) {
    return (
      <div className="space-y-8">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-400 animate-spin text-4xl">sync</span>
          <p className="text-sm text-slate-500 mt-4">{tr('Loading profile...')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {showSuccessMessage && (
        <BuyerProfileSavedMessage setShowSuccessMessage={setShowSuccessMessage} />
      )}

      {/* Avatar & Personal Info */}
      <BuyerProfileCard
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        refetchProfile={refetchProfile}
        imagePreview={imagePreview}
        isUploadingImage={isUploadingImage}
        getInitials={getInitials}
        formData={formData}
        currentUser={currentUser}
        fileInputRef={fileInputRef}
        handleImageSelect={handleImageSelect}
        handleRemoveImage={handleRemoveImage}
        handleInputChange={handleInputChange}
      />

      <BuyerProfilePhotoUpload isEditMode={isEditMode} handleSave={handleSave} isUpdatingProfile={isUpdatingProfile} isUploadingImage={isUploadingImage} formData={formData} />
    </div>
  );
}
