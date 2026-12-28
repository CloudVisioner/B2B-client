import { tr } from '../../i18n';
import { OrganizationLogo } from './OrganizationLogo';
import { OrganizationFields } from './OrganizationFields';
import { useOrganizationForm } from './useOrganizationForm';
import { useOrganizationApi } from './useOrganizationApi';
import { organizationInputHandlers } from './organizationInputHandlers';

interface OrganizationProfileCardProps {
  isEditMode: ReturnType<typeof useOrganizationForm>['isEditMode'];
  setIsEditMode: ReturnType<typeof useOrganizationForm>['setIsEditMode'];
  refetch: ReturnType<typeof useOrganizationApi>['refetch'];
  imagePreview: ReturnType<typeof useOrganizationForm>['imagePreview'];
  formData: ReturnType<typeof useOrganizationForm>['formData'];
  getImageUrl: ReturnType<typeof organizationInputHandlers>['getImageUrl'];
  isUploadingImage: ReturnType<typeof useOrganizationForm>['isUploadingImage'];
  fileInputRef: ReturnType<typeof useOrganizationForm>['fileInputRef'];
  handleImageSelect: ReturnType<typeof organizationInputHandlers>['handleImageSelect'];
  imageFile: ReturnType<typeof useOrganizationForm>['imageFile'];
  handleInputChange: ReturnType<typeof organizationInputHandlers>['handleInputChange'];
}

export function OrganizationProfileCard({ isEditMode, setIsEditMode, refetch, imagePreview, formData, getImageUrl, isUploadingImage, fileInputRef, handleImageSelect, imageFile, handleInputChange }: OrganizationProfileCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Organization Profile')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{tr('Manage your provider organization')}</p>
        </div>
        {!isEditMode && (
          <button
            onClick={() => setIsEditMode(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 dark:hover:bg-slate-800 border border-indigo-200 dark:border-slate-700 transition-colors"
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
            {tr('Cancel')}
          </button>
        )}
      </div>

      <div className="flex items-start gap-8">
        {/* Logo */}
        <OrganizationLogo
          imagePreview={imagePreview}
          formData={formData}
          getImageUrl={getImageUrl}
          isUploadingImage={isUploadingImage}
          isEditMode={isEditMode}
          fileInputRef={fileInputRef}
          handleImageSelect={handleImageSelect}
          imageFile={imageFile}
        />

        {/* Fields */}
        <OrganizationFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
      </div>
    </div>
  );
}
