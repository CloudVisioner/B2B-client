import { tr } from '../../i18n';
import { demoCover } from '../marketplace/providerDisplay';
import { ProviderOrgLogo } from './ProviderOrgLogo';
import { ProviderOrgFields } from './ProviderOrgFields';
import { useProviderOrgSync } from './useProviderOrgSync';
import { useProviderOrgState } from './useProviderOrgState';

type ProviderOrgProfileCardProps =
  Pick<ReturnType<typeof useProviderOrgState>,
    'isEditMode' | 'setIsEditMode' | 'formData' | 'imagePreview' | 'isUploadingImage' | 'fileInputRef'
    | 'imageFile'>
  & Record<'router' | 'refetch' | 'handleImageSelect', any>
  & {
    organizationExists: ReturnType<typeof useProviderOrgSync>['organizationExists']; orgLoading: boolean;
    getImageUrl: (imagePath: string | null | undefined) => string; userName: string;
    handleInputChange: (field: string, value: string | string[]) => void;
  };

type ProviderOrgCardFooterProps = Pick<ProviderOrgProfileCardProps, 'imagePreview' | 'formData' | 'getImageUrl' | 'isUploadingImage' | 'userName' | 'isEditMode' | 'fileInputRef' | 'handleImageSelect' | 'imageFile' | 'handleInputChange'>;

function ProviderOrgCardFooter({ imagePreview, formData, getImageUrl, isUploadingImage, userName, isEditMode, fileInputRef, handleImageSelect, imageFile, handleInputChange }: ProviderOrgCardFooterProps) {
  return (
    <div className="flex items-start gap-8">
      {/* Logo */}
      <ProviderOrgLogo
        imagePreview={imagePreview}
        formData={formData}
        getImageUrl={getImageUrl}
        isUploadingImage={isUploadingImage}
        userName={userName}
        isEditMode={isEditMode}
        fileInputRef={fileInputRef}
        handleImageSelect={handleImageSelect}
        imageFile={imageFile}
      />

      {/* Fields – provider flavored */}
      <ProviderOrgFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
    </div>
  );
}

export function ProviderOrgProfileCard({ organizationExists, orgLoading, router, isEditMode, setIsEditMode, refetch, formData, imagePreview, getImageUrl, isUploadingImage, userName, fileInputRef, handleImageSelect, imageFile, handleInputChange }: ProviderOrgProfileCardProps) {
  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
        <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Organization Profile')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {organizationExists 
              ? tr('Update how clients see your provider organization in the marketplace.')
              : tr('Create your provider organization profile to get started.')}
          </p>
        </div>
          <div className="flex items-center gap-2">
            {!orgLoading && organizationExists ? (
              <button
                onClick={() => router.push('/provider/settings')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 dark:hover:bg-slate-800 border border-indigo-200 dark:border-slate-700 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
                {tr('Edit')}
              </button>
            ) : !orgLoading && !organizationExists ? (
              !isEditMode ? (
                <button
                  onClick={() => setIsEditMode(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-[var(--primary)] hover:bg-indigo-50 dark:hover:bg-slate-800 border border-indigo-200 dark:border-slate-700 transition-colors"
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-lg">add</span>
                  {tr('Create Organization')}
                </button>
              ) : null
            ) : null}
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
        </div>

      {demoCover(formData.organizationImage) && (
        <img src={demoCover(formData.organizationImage)} alt="" width={1600} height={600} className="mb-6 aspect-[8/3] max-h-56 w-full rounded-2xl object-cover" />
      )}
      <ProviderOrgCardFooter imagePreview={imagePreview} formData={formData} getImageUrl={getImageUrl} isUploadingImage={isUploadingImage} userName={userName} isEditMode={isEditMode} fileInputRef={fileInputRef} handleImageSelect={handleImageSelect} imageFile={imageFile} handleInputChange={handleInputChange} />
    </section>
  );
}
