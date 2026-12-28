import { tr } from '../../i18n';
import { demoCover } from '../marketplace/providerDisplay';
import { OrganizationLogoUpload } from './OrganizationLogoUpload';
import { OrganizationFormFields } from './OrganizationFormFields';

type OrganizationFormCardProps =
  Record<'organizationExists' | 'fileInputRef' | 'handleLogoSelect', any>
  & {
    isEditMode: boolean; handleEditToggle: () => void; isSaved: boolean; logoPreview: string;
    formData: { orgName: string; industry: string; location: string; description: string; logoUrl: string; };
    isUploadingLogo: boolean; getInitials: (name: string) => string; logoFile: File | null;
    handleInputChange: (field: string, value: string) => void;
  };

type OrganizationFormCardFooterProps = Pick<OrganizationFormCardProps, 'logoPreview' | 'formData' | 'isUploadingLogo' | 'getInitials' | 'fileInputRef' | 'handleLogoSelect' | 'isEditMode' | 'logoFile' | 'handleInputChange'>;

function OrganizationFormCardFooter({ logoPreview, formData, isUploadingLogo, getInitials, fileInputRef, handleLogoSelect, isEditMode, logoFile, handleInputChange }: OrganizationFormCardFooterProps) {
  return (
    <div className="flex items-start gap-8">
      {/* Logo upload */}
      <OrganizationLogoUpload
        logoPreview={logoPreview}
        formData={formData}
        isUploadingLogo={isUploadingLogo}
        getInitials={getInitials}
        fileInputRef={fileInputRef}
        handleLogoSelect={handleLogoSelect}
        isEditMode={isEditMode}
        logoFile={logoFile}
      />

      {/* Fields */}
      <OrganizationFormFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
    </div>
  );
}

export function OrganizationFormCard({ organizationExists, isEditMode, handleEditToggle, isSaved, logoPreview, formData, isUploadingLogo, getInitials, fileInputRef, handleLogoSelect, logoFile, handleInputChange }: OrganizationFormCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{tr('Organization Profile')}</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            {organizationExists ? tr('Update your organization information') : tr('Create your organization to get started')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {organizationExists && !isEditMode && (
            <button
              onClick={handleEditToggle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 border border-indigo-200 transition-colors"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
              {tr('Edit')}
            </button>
          )}
          {isEditMode && (
            <button
              onClick={handleEditToggle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
              {tr('Cancel')}
            </button>
          )}
          {isSaved && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
              <span translate="no" className="notranslate material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
              {organizationExists ? tr('Saved') : tr('Created')}
            </span>
          )}
        </div>
      </div>

      {demoCover(logoPreview) && (
        <img src={demoCover(logoPreview)} alt="" width={1600} height={600} className="mb-6 aspect-[8/3] max-h-56 w-full rounded-2xl object-cover" />
      )}
      <OrganizationFormCardFooter logoPreview={logoPreview} formData={formData} isUploadingLogo={isUploadingLogo} getInitials={getInitials} fileInputRef={fileInputRef} handleLogoSelect={handleLogoSelect} isEditMode={isEditMode} logoFile={logoFile} handleInputChange={handleInputChange} />
    </div>
  );
}
