import { tr } from '../../i18n';
import { BuyerOrgLogo } from './BuyerOrgLogo';
import { BuyerOrgFields } from './BuyerOrgFields';
import { useBuyerOrgForm } from './useBuyerOrgForm';
import { useBuyerOrgData } from './useBuyerOrgData';
import { useBuyerOrgMutation } from './useBuyerOrgMutation';

interface BuyerOrgCardProps {
  isEditMode: ReturnType<typeof useBuyerOrgForm>['isEditMode'];
  setIsEditMode: ReturnType<typeof useBuyerOrgForm>['setIsEditMode'];
  refetch: ReturnType<typeof useBuyerOrgData>['refetch'];
  logoPreview: ReturnType<typeof useBuyerOrgForm>['logoPreview'];
  formData: ReturnType<typeof useBuyerOrgForm>['formData'];
  isUploadingLogo: ReturnType<typeof useBuyerOrgForm>['isUploadingLogo'];
  getInitials: (name: string) => string;
  fileInputRef: ReturnType<typeof useBuyerOrgForm>['fileInputRef'];
  handleLogoSelect: any;
  logoFile: ReturnType<typeof useBuyerOrgForm>['logoFile'];
  handleInputChange: ReturnType<typeof useBuyerOrgMutation>['handleInputChange'];
}

export function BuyerOrgCard({ isEditMode, setIsEditMode, refetch, logoPreview, formData, isUploadingLogo, getInitials, fileInputRef, handleLogoSelect, logoFile, handleInputChange }: BuyerOrgCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{tr('Company Profile')}</h3>
          <p className="text-sm text-slate-500 mt-0.5">{tr('Edit your company information')}</p>
        </div>
        {!isEditMode && (
          <button
            onClick={() => setIsEditMode(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 border border-indigo-200 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
            {tr('Edit')}
          </button>
        )}
        {isEditMode && (
          <button
            onClick={() => {
              setIsEditMode(false);
              refetch();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
            {tr('Cancel')}
          </button>
        )}
      </div>

      <div className="flex items-start gap-8">
        <BuyerOrgLogo
          logoPreview={logoPreview}
          formData={formData}
          isUploadingLogo={isUploadingLogo}
          getInitials={getInitials}
          isEditMode={isEditMode}
          fileInputRef={fileInputRef}
          handleLogoSelect={handleLogoSelect}
          logoFile={logoFile}
        />

        <BuyerOrgFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
      </div>
    </div>
  );
}
