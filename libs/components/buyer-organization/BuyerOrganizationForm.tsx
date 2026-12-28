import React, { useRef, useState } from 'react';
import { tr } from '../../i18n';
import { OrganizationFormCard } from './OrganizationFormCard';
import { buyerOrgFormActions } from './buyerOrgFormActions';
import { useBuyerOrgEditing } from './useBuyerOrgEditing';
import { useBuyerOrgLoad } from './useBuyerOrgLoad';

type OrganizationSavedMessageProps = Pick<ReturnType<typeof useBuyerOrgLoad>, 'organizationExists'>
  & { setShowSuccessMessage: React.Dispatch<React.SetStateAction<boolean>> };

function OrganizationSavedMessage({ organizationExists, setShowSuccessMessage }: OrganizationSavedMessageProps) {
  return (
    <div className="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
      <span translate="no" className="notranslate material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
        check_circle
      </span>
      <div>
        <p className="font-bold text-sm">{tr('Success!')}</p>
        <p className="text-xs text-emerald-50">
          {organizationExists ? tr('Organization updated successfully') : tr('Organization created successfully')}
        </p>
      </div>
      <button onClick={() => setShowSuccessMessage(false)} className="ml-auto text-white/80 hover:text-white">
        <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
      </button>
    </div>
  );
}

type OrganizationLogoUploadProps = Pick<ReturnType<typeof buyerOrgFormActions>, 'handleSave'>
  & Pick<ReturnType<typeof useBuyerOrgEditing>, 'isCreating'>
  & Pick<ReturnType<typeof useBuyerOrgLoad>, 'orgLoading' | 'organizationExists'>
  & { isEditMode: boolean; isUploadingLogo: boolean; formData: any };

function OrganizationLogoUpload({ isEditMode, handleSave, isCreating, isUploadingLogo, orgLoading, formData, organizationExists }: OrganizationLogoUploadProps) {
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
            !formData.location ||
            !formData.description
          }
          className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
        >
          {isCreating || isUploadingLogo ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
              {isUploadingLogo ? tr('Uploading Logo...') : organizationExists ? tr('Saving...') : tr('Creating...')}
            </>
          ) : (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg">
                {organizationExists ? 'save' : 'add'}
              </span>
              {organizationExists ? tr('Save Changes') : tr('Create Organization')}
            </>
          )}
        </button>
      </div>
    )
  );
}

export function BuyerOrganizationForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInitializedEditModeRef = useRef(false);
  const [formData, setFormData] = useState({
    orgName: '',
    industry: '',
    location: '',
    description: '',
    logoUrl: '',
  });
  const [isSaved, setIsSaved] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const { organizationExists, orgData, refetch, getImageUrl, orgLoading } = useBuyerOrgLoad({ successTimeoutRef, isEditMode, setFormData, logoFile, setLogoPreview });

  const { isCreating, createOrg } = useBuyerOrgEditing({ hasInitializedEditModeRef, organizationExists, setIsEditMode, orgData, setIsSaved, setShowSuccessMessage, setLogoFile, refetch, successTimeoutRef });

  const { handleEditToggle, getInitials, handleLogoSelect, handleInputChange, handleSave } = buyerOrgFormActions({ isEditMode, setFormData, setIsSaved, orgData, logoPreview, getImageUrl, setLogoPreview, setLogoFile, setIsEditMode, isCreating, formData, logoFile, setIsUploadingLogo, createOrg, fileInputRef });

  return (
    <div className="space-y-8">
      {/* Success Message Toast */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
          <OrganizationSavedMessage organizationExists={organizationExists} setShowSuccessMessage={setShowSuccessMessage} />
        </div>
      )}

      {/* Organization Form Card */}
      <OrganizationFormCard
        organizationExists={organizationExists}
        isEditMode={isEditMode}
        handleEditToggle={handleEditToggle}
        isSaved={isSaved}
        logoPreview={logoPreview}
        formData={formData}
        isUploadingLogo={isUploadingLogo}
        getInitials={getInitials}
        fileInputRef={fileInputRef}
        handleLogoSelect={handleLogoSelect}
        logoFile={logoFile}
        handleInputChange={handleInputChange}
      />


      <OrganizationLogoUpload isEditMode={isEditMode} handleSave={handleSave} isCreating={isCreating} isUploadingLogo={isUploadingLogo} orgLoading={orgLoading} formData={formData} organizationExists={organizationExists} />
    </div>
  );
}

