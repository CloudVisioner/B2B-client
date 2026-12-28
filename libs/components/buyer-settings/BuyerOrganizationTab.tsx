import React from 'react';
import { localePath, tr } from '../../i18n';
import { buyerOrgInputs } from './buyerOrgInputs';
import { buyerOrgSave } from './buyerOrgSave';
import { useBuyerOrgMutation } from './useBuyerOrgMutation';
import { useBuyerOrgData } from './useBuyerOrgData';
import { useBuyerOrgForm } from './useBuyerOrgForm';
import { BuyerOrgCard } from './BuyerOrgCard';

function BuyerOrgSavedMessage({ isCreated, setShowSuccessMessage }: Pick<ReturnType<typeof useBuyerOrgForm>, 'isCreated' | 'setShowSuccessMessage'>) {
  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
      <div className="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
        <span translate="no" className="notranslate material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
        <div>
          <p className="font-bold text-sm">{tr('Success!')}</p>
          <p className="text-xs text-emerald-50">
            {isCreated ? tr('Organization created successfully') : tr('Organization updated successfully')}
          </p>
        </div>
        <button onClick={() => setShowSuccessMessage(false)} className="ml-auto text-white/80 hover:text-white">
          <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
        </button>
      </div>
    </div>
  );
}

type BuyerOrgLogoUploadProps = Pick<ReturnType<typeof useBuyerOrgForm>, 'isEditMode' | 'isUploadingLogo' | 'formData'>
  & Pick<ReturnType<typeof buyerOrgSave>, 'handleSave'>
  & Pick<ReturnType<typeof useBuyerOrgMutation>, 'isCreating'>
  & Pick<ReturnType<typeof useBuyerOrgData>, 'orgLoading'>;

function BuyerOrgLogoUpload({ isEditMode, handleSave, isCreating, isUploadingLogo, orgLoading, formData }: BuyerOrgLogoUploadProps) {
  return (
    isEditMode && (
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={
            isCreating ||
            isUploadingLogo ||
            orgLoading ||
            !formData.orgName ||
            !formData.industry ||
            !formData.location
          }
          className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
        >
          {isCreating || isUploadingLogo ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
              {isUploadingLogo ? tr('Uploading Logo...') : tr('Saving...')}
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
   Organization Tab (Edit Only)
   ═══════════════════════════════════════════════════════════ */
export function BuyerOrganizationTab() {
  const {
    successTimeoutRef, isEditMode, logoFile, setFormData, logoPreview, setLogoPreview, setShowSuccessMessage,
    setIsCreated, orgExistedBeforeSaveRef, setIsEditMode, setLogoFile, formData, setIsUploadingLogo, fileInputRef,
    showSuccessMessage, isCreated, isUploadingLogo,
  } = useBuyerOrgForm();

  const { refetch, getImageUrl, organizationExists, orgLoading } = useBuyerOrgData({ successTimeoutRef, isEditMode, logoFile, setFormData, logoPreview, setLogoPreview });

  const { isCreating, createOrg, handleInputChange } = useBuyerOrgMutation({ setShowSuccessMessage, setIsCreated, orgExistedBeforeSaveRef, setIsEditMode, setLogoFile, refetch, successTimeoutRef, isEditMode, setFormData });


  const { handleSave } = buyerOrgSave({ isCreating, formData, logoFile, setIsUploadingLogo, setFormData, setLogoPreview, getImageUrl, setLogoFile, orgExistedBeforeSaveRef, organizationExists, createOrg });

  const { getInitials, handleLogoSelect } = buyerOrgInputs({ isEditMode, fileInputRef, logoPreview, setLogoFile, setLogoPreview });

  if (!organizationExists) {
    return (
      <div className="space-y-8">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-slate-600">{tr('Please create an organization first on the Organizations page.')}</p>
          <button
            onClick={() => window.location.href = localePath('/organizations')}
            className="mt-4 bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all"
          >
            {tr('Go to Organizations')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {showSuccessMessage && (
        <BuyerOrgSavedMessage isCreated={isCreated} setShowSuccessMessage={setShowSuccessMessage} />
      )}

      <BuyerOrgCard
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        refetch={refetch}
        logoPreview={logoPreview}
        formData={formData}
        isUploadingLogo={isUploadingLogo}
        getInitials={getInitials}
        fileInputRef={fileInputRef}
        handleLogoSelect={handleLogoSelect}
        logoFile={logoFile}
        handleInputChange={handleInputChange}
      />

      <BuyerOrgLogoUpload isEditMode={isEditMode} handleSave={handleSave} isCreating={isCreating} isUploadingLogo={isUploadingLogo} orgLoading={orgLoading} formData={formData} />
    </div>
  );
}
