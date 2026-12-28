import { tr, msg } from '../../i18n';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';
import { useBuyerOrgForm } from './useBuyerOrgForm';

interface BuyerOrgLogoProps {
  logoPreview: ReturnType<typeof useBuyerOrgForm>['logoPreview'];
  formData: ReturnType<typeof useBuyerOrgForm>['formData'];
  isUploadingLogo: ReturnType<typeof useBuyerOrgForm>['isUploadingLogo'];
  getInitials: (name: string) => string;
  isEditMode: ReturnType<typeof useBuyerOrgForm>['isEditMode'];
  fileInputRef: ReturnType<typeof useBuyerOrgForm>['fileInputRef'];
  handleLogoSelect: any;
  logoFile: ReturnType<typeof useBuyerOrgForm>['logoFile'];
}

export function BuyerOrgLogo({ logoPreview, formData, isUploadingLogo, getInitials, isEditMode, fileInputRef, handleLogoSelect, logoFile }: BuyerOrgLogoProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {logoPreview ? (
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-100 shadow-lg">
            <img 
              src={logoPreview} 
              alt={tr('Company logo')} 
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
            {getInitials(formData.orgName || msg('Company'))}
          </div>
        )}
      </div>
      {isEditMode && (
        <>
          <input ref={fileInputRef} type="file" hidden id="logo-upload-input" onChange={handleLogoSelect} accept="image/jpg, image/jpeg, image/png, image/webp" disabled={isUploadingLogo} />
          <label htmlFor="logo-upload-input" className={`text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer ${isUploadingLogo ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {logoFile ? tr('Change Logo') : logoPreview ? tr('Change Logo') : tr('Upload Logo')}
          </label>
        </>
      )}
    </div>
  );
}
