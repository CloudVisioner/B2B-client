/** The provider's company page. */
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn } from '../../libs/auth';
import { getHeaders } from '../../apollo/utils';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../../libs/components/dashboard/ProviderHeader';
import { GET_PROVIDER_ORGANIZATION } from '../../apollo/user/query';
import { tr } from '../../libs/i18n';
import { providerOrgSave } from '../../libs/components/provider-organizations/providerOrgSave';

/* ═══════════════════════════════════════════════════════════
   Category and SubCategory Options
   ═══════════════════════════════════════════════════════════ */
import { providerOrgInputs } from '../../libs/components/provider-organizations/providerOrgInputs';
import { useProviderOrgMutations } from '../../libs/components/provider-organizations/useProviderOrgMutations';
import { useProviderOrgSync } from '../../libs/components/provider-organizations/useProviderOrgSync';
import { useProviderOrgGuards } from '../../libs/components/provider-organizations/useProviderOrgGuards';
import { useProviderOrgState } from '../../libs/components/provider-organizations/useProviderOrgState';
import { ProviderCategoriesCard } from '../../libs/components/provider-organizations/ProviderCategoriesCard';
import { ProviderOrgProfileCard } from '../../libs/components/provider-organizations/ProviderOrgProfileCard';

type OrganizationSavedNoticeProps = Pick<ReturnType<typeof useProviderOrgState>, 'showSuccessMessage' | 'setShowSuccessMessage'>
  & Pick<ReturnType<typeof useProviderOrgSync>, 'organizationExists'>;

function OrganizationSavedNotice({ showSuccessMessage, organizationExists, setShowSuccessMessage }: OrganizationSavedNoticeProps) {
  return (
    showSuccessMessage && (
      <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
        <div className="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
          <span translate="no" className="notranslate material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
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
      </div>
    )
  );
}

type OrganizationImageUploadProps = Pick<ReturnType<typeof useProviderOrgState>, 'isEditMode' | 'isUploadingImage' | 'formData'>
  & Pick<ReturnType<typeof providerOrgSave>, 'handleSave'>
  & Pick<ReturnType<typeof useProviderOrgMutations>, 'isSaving'>
  & Pick<ReturnType<typeof useProviderOrgSync>, 'organizationExists'>
  & { orgLoading: boolean };

function OrganizationImageUpload({ isEditMode, handleSave, isSaving, isUploadingImage, orgLoading, formData, organizationExists }: OrganizationImageUploadProps) {
  return (
    isEditMode && (
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving || isUploadingImage || orgLoading || !formData.organizationName.trim()}
          className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
        >
          {isSaving || isUploadingImage ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
              {isUploadingImage ? tr('Uploading Image...') : tr('Saving...')}
            </>
          ) : (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg">save</span>
              {organizationExists ? tr('Save Changes') : tr('Create Organization')}
            </>
          )}
        </button>
      </div>
    )
  );
}

function OrganizationsFooter({ router }: { router: any }) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-[var(--border)]">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
      <button
        onClick={() => router.push('/provider/jobs')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">work</span>
        {tr('Find Jobs')}
      </button>
      <button
        onClick={() => router.push('/provider/organizations')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
        {tr('Manage Organizations')}
      </button>
      <button 
        onClick={() => router.push('/provider/help-support')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
        {tr('Help & Support')}
      </button>
    </div>
  );
}

type OrganizationContentProps = Pick<ReturnType<typeof useProviderOrgState>, 'showSuccessMessage' | 'setShowSuccessMessage' | 'isEditMode' | 'setIsEditMode' | 'formData' | 'imagePreview' | 'isUploadingImage' | 'fileInputRef' | 'imageFile'>
  & Pick<ReturnType<typeof useProviderOrgSync>, 'organizationExists'>
  & Pick<ReturnType<typeof providerOrgInputs>, 'getImageUrl' | 'handleImageSelect' | 'handleCategoryToggle' | 'handleSubCategoryToggle'>
  & Pick<ReturnType<typeof providerOrgSave>, 'handleSave'>
  & Pick<ReturnType<typeof useProviderOrgMutations>, 'isSaving'>
  & Record<'orgData' | 'router' | 'refetch', any>
  & { orgLoading: boolean; userName: string; handleInputChange: (field: string, value: string | string[]) => void };

function OrganizationContent({ orgLoading, orgData, showSuccessMessage, organizationExists, setShowSuccessMessage, router, isEditMode, setIsEditMode, refetch, formData, imagePreview, getImageUrl, isUploadingImage, userName, fileInputRef, handleImageSelect, imageFile, handleInputChange, handleCategoryToggle, handleSubCategoryToggle, handleSave, isSaving }: OrganizationContentProps) {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Loading State */}
      {orgLoading && !orgData && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400">{tr('Loading organization data...')}</p>
        </div>
      )}

      <OrganizationSavedNotice showSuccessMessage={showSuccessMessage} organizationExists={organizationExists} setShowSuccessMessage={setShowSuccessMessage} />

      {/* Top card: Organization profile shared pattern */}
      <ProviderOrgProfileCard
        organizationExists={organizationExists}
        orgLoading={orgLoading}
        router={router}
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        refetch={refetch}
        formData={formData}
        imagePreview={imagePreview}
        getImageUrl={getImageUrl}
        isUploadingImage={isUploadingImage}
        userName={userName}
        fileInputRef={fileInputRef}
        handleImageSelect={handleImageSelect}
        imageFile={imageFile}
        handleInputChange={handleInputChange}
      />

      {/* Categories and Subcategories Section */}
      <ProviderCategoriesCard
        handleCategoryToggle={handleCategoryToggle}
        isEditMode={isEditMode}
        formData={formData}
        handleSubCategoryToggle={handleSubCategoryToggle}
      />

      <OrganizationImageUpload isEditMode={isEditMode} handleSave={handleSave} isSaving={isSaving} isUploadingImage={isUploadingImage} orgLoading={orgLoading} formData={formData} organizationExists={organizationExists} />

    {/* Footer - Matching Buyer Dashboard Style */}
    <OrganizationsFooter router={router} />
    <div className="pb-8">
      <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
    </div>
    </div>
  );
}

export default function ProviderOrganizationsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    isMountedRef, imageBlobUrlRef, imageFile, setImagePreview, isEditMode, setFormData, setImageFile,
    setSelectedCategory, setIsEditMode, setShowSuccessMessage, formData, selectedCategory, fileInputRef,
    setIsUploadingImage, showSuccessMessage, imagePreview, isUploadingImage,
  } = useProviderOrgState();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useProviderOrgGuards({ setMounted, router, currentUser, successTimeoutRef, imageBlobUrlRef });

  // Load organization data
  const { data: orgData, loading: orgLoading, refetch, error: orgError } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn() || !mounted,
    fetchPolicy: 'network-only', // Always fetch fresh data from server
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const handleInputChange = (field: string, value: string | string[]) => {
    if (!isEditMode) return;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const { getImageUrl, handleImageSelect, handleCategoryToggle, handleSubCategoryToggle } = providerOrgInputs({ isEditMode, formData, handleInputChange, selectedCategory, setSelectedCategory, imageBlobUrlRef, setImageFile, setImagePreview, fileInputRef });

  const { organizationExists } = useProviderOrgSync({ orgData, imageFile, getImageUrl, imageBlobUrlRef, setImagePreview, isEditMode, setFormData, setImageFile, setSelectedCategory, orgError, orgLoading, setIsEditMode });

  const flashSuccess = () => {
    if (!isMountedRef.current) return;
    setShowSuccessMessage(true);
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    successTimeoutRef.current = setTimeout(() => {
      if (!isMountedRef.current) return;
      setShowSuccessMessage(false);
    }, 3000);
  };

  const { updateOrg, createOrg, isSaving } = useProviderOrgMutations({ isMountedRef, setIsEditMode, flashSuccess });

  const { handleSave } = providerOrgSave({ formData, imageFile, isMountedRef, setIsUploadingImage, setFormData, imageBlobUrlRef, setImagePreview, setImageFile, organizationExists, orgData, updateOrg, createOrg });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const userName = currentUser?.userNick || tr('Provider');

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden antialiased">
      {/* Sidebar */}
      <ProviderSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <ProviderHeader title={tr('Organizations')} />

        <main className="flex-1 overflow-y-auto p-8">
          <OrganizationContent orgLoading={orgLoading} orgData={orgData} showSuccessMessage={showSuccessMessage} organizationExists={organizationExists} setShowSuccessMessage={setShowSuccessMessage} router={router} isEditMode={isEditMode} setIsEditMode={setIsEditMode} refetch={refetch} formData={formData} imagePreview={imagePreview} getImageUrl={getImageUrl} isUploadingImage={isUploadingImage} userName={userName} fileInputRef={fileInputRef} handleImageSelect={handleImageSelect} imageFile={imageFile} handleInputChange={handleInputChange} handleCategoryToggle={handleCategoryToggle} handleSubCategoryToggle={handleSubCategoryToggle} handleSave={handleSave} isSaving={isSaving} />
        </main>
      </div>
    </div>
  );
}

