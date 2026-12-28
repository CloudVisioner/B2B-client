import { tr, msg } from '../../i18n';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';

type OrganizationLogoUploadProps =
  Record<'fileInputRef' | 'handleLogoSelect', any>
  & {
    logoPreview: string;
    formData: { orgName: string; industry: string; location: string; description: string; logoUrl: string; };
    isUploadingLogo: boolean; getInitials: (name: string) => string; isEditMode: boolean; logoFile: File | null;
  };

export function OrganizationLogoUpload({ logoPreview, formData, isUploadingLogo, getInitials, fileInputRef, handleLogoSelect, isEditMode, logoFile }: OrganizationLogoUploadProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {logoPreview ? (
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-100 shadow-lg dark:bg-slate-800">
            <img 
              src={logoPreview} 
              alt={tr('Organization logo')} 
              className="block h-full w-full min-h-0 object-cover object-center"
              onError={(e) => {
                showInitialsOnError(e, formData.orgName);
              }}
            />
            {isUploadingLogo && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-white animate-spin">sync</span>
              </div>
            )}
          </div>
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-200">
            {getInitials(formData.orgName || msg('Organization'))}
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        hidden
        id="buyer-logo-upload-input"
        onChange={handleLogoSelect}
        accept="image/jpg, image/jpeg, image/png, image/webp"
        disabled={isUploadingLogo || !isEditMode}
      />
      {isEditMode && (
        <label
          htmlFor="buyer-logo-upload-input"
          className={`text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer ${
                  isUploadingLogo ? 'opacity-50 cursor-not-allowed' : ''
                }`}
        >
          {logoFile ? tr('Change Logo') : logoPreview ? tr('Change Logo') : tr('Upload Logo')}
        </label>
      )}
      {logoFile && (
        <p className="text-xs text-slate-500 text-center max-w-[96px]">
          {tr('New logo selected. Click "Save Changes" to upload.')}
        </p>
      )}
    </div>
  );
}
