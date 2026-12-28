import { tr } from '../../i18n';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';
import { useProviderOrgState } from './useProviderOrgState';

interface ProviderOrgLogoProps {
  imagePreview: ReturnType<typeof useProviderOrgState>['imagePreview'];
  formData: ReturnType<typeof useProviderOrgState>['formData'];
  getImageUrl: (imagePath: string | null | undefined) => string;
  isUploadingImage: ReturnType<typeof useProviderOrgState>['isUploadingImage'];
  userName: string;
  isEditMode: ReturnType<typeof useProviderOrgState>['isEditMode'];
  fileInputRef: ReturnType<typeof useProviderOrgState>['fileInputRef'];
  handleImageSelect: any;
  imageFile: ReturnType<typeof useProviderOrgState>['imageFile'];
}

export function ProviderOrgLogo({ imagePreview, formData, getImageUrl, isUploadingImage, userName, isEditMode, fileInputRef, handleImageSelect, imageFile }: ProviderOrgLogoProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {(imagePreview || formData.organizationImage) ? (
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-100 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <img 
              src={imagePreview || getImageUrl(formData.organizationImage)} 
              alt={tr('Organization Logo')} 
              className="block h-full w-full min-h-0 object-cover object-center"
              onError={(e) => {
                showInitialsOnError(e, formData.organizationName);
              }}
            />
            {isUploadingImage && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-white animate-spin">sync</span>
              </div>
            )}
          </div>
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-200">
            {formData.organizationName
              ? formData.organizationName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)
              : userName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2) || tr('PR')}
          </div>
        )}
      </div>
      {isEditMode && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            id="organization-logo-input"
            onChange={handleImageSelect}
            accept="image/jpg, image/jpeg, image/png, image/webp"
            disabled={isUploadingImage}
          />
          <label
            htmlFor="organization-logo-input"
            className={`text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer ${isUploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {imageFile ? tr('Change Logo') : imagePreview ? tr('Change Logo') : tr('Upload Logo')}
          </label>
        </>
      )}
    </div>
  );
}
