import { tr, msg } from '../../i18n';
import { useBuyerProfileForm } from './useBuyerProfileForm';

interface BuyerProfilePhotoProps {
  imagePreview: ReturnType<typeof useBuyerProfileForm>['imagePreview'];
  isUploadingImage: ReturnType<typeof useBuyerProfileForm>['isUploadingImage'];
  getInitials: (name: string) => string;
  formData: ReturnType<typeof useBuyerProfileForm>['formData'];
  currentUser: any;
  isEditMode: ReturnType<typeof useBuyerProfileForm>['isEditMode'];
  fileInputRef: ReturnType<typeof useBuyerProfileForm>['fileInputRef'];
  handleImageSelect: any;
  handleRemoveImage: () => void;
}

export function BuyerProfilePhoto({ imagePreview, isUploadingImage, getInitials, formData, currentUser, isEditMode, fileInputRef, handleImageSelect, handleRemoveImage }: BuyerProfilePhotoProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {imagePreview ? (
          <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-slate-200 bg-slate-100 shadow-lg">
            <img
              src={imagePreview}
              alt={tr('Profile')}
              className="block h-full w-full min-h-0 object-cover object-center"
            />
            {isUploadingImage && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-white animate-spin">sync</span>
              </div>
            )}
          </div>
        ) : (
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-200" style={{ display: 'flex' }}>
            {getInitials(formData.userNick || currentUser?.userNick || msg('User'))}
          </div>
        )}
        {isEditMode && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-slate-500 text-sm">photo_camera</span>
          </button>
        )}
      </div>
      {isEditMode && (
        <>
          <input ref={fileInputRef} type="file" hidden onChange={handleImageSelect} accept="image/jpg, image/jpeg, image/png, image/webp" disabled={isUploadingImage} />
          <button
            onClick={handleRemoveImage}
            className="text-xs font-bold text-red-500 hover:underline"
            disabled={!imagePreview}
          >
            {tr('Remove')}
          </button>
        </>
      )}
    </div>
  );
}
