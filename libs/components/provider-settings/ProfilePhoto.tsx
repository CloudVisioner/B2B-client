import { tr } from '../../i18n';
import { useProfileForm } from './hooks/useProfileForm';
import { useProfileSave } from './hooks/useProfileSave';
import { useProfileInputs } from './hooks/useProfileInputs';

interface ProfilePhotoProps {
  imagePreview: ReturnType<typeof useProfileForm>['imagePreview'];
  isUploadingImage: ReturnType<typeof useProfileForm>['isUploadingImage'];
  getInitials: ReturnType<typeof useProfileSave>['getInitials'];
  formData: ReturnType<typeof useProfileForm>['formData'];
  isEditMode: ReturnType<typeof useProfileForm>['isEditMode'];
  fileInputRef: ReturnType<typeof useProfileForm>['fileInputRef'];
  handleImageSelect: ReturnType<typeof useProfileInputs>['handleImageSelect'];
  imageFile: ReturnType<typeof useProfileForm>['imageFile'];
}

export function ProfilePhoto({ imagePreview, isUploadingImage, getInitials, formData, isEditMode, fileInputRef, handleImageSelect, imageFile }: ProfilePhotoProps) {
  return (
    <div className="flex flex-col items-center gap-3">
        <div className="relative">
    {imagePreview ? (
      <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-slate-200 bg-slate-100 shadow-lg dark:border-slate-700 dark:bg-slate-800">
        <img
          src={imagePreview}
          alt={tr('Profile')}
          className="block h-full w-full min-h-0 object-cover object-center"
        />
        {isUploadingImage && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span translate="no" className="notranslate material-symbols-outlined animate-spin text-white">sync</span>
          </div>
        )}
      </div>
    ) : (
      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-200" style={{ display: 'flex' }}>
        {getInitials(formData.providerFullName || formData.providerDisplayName || tr('Provider'))}
            </div>
          )}
        </div>
        {isEditMode && (
          <>
      <input ref={fileInputRef} type="file" hidden id="profile-image-input" onChange={handleImageSelect} accept="image/jpg, image/jpeg, image/png, image/webp" disabled={isUploadingImage} />
      <label htmlFor="profile-image-input" className={`text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer ${isUploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}>
        {imageFile ? tr('Change Photo') : imagePreview ? tr('Change Photo') : tr('Upload Photo')}
            </label>
          </>
        )}
      </div>
  );
}
