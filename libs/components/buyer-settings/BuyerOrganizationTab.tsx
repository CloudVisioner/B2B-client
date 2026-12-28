import React, { useState, useEffect, useRef } from 'react';
import { GRAPHQL_URL } from '@/config/urls';
import { useMutation, useQuery } from '@apollo/client';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { CREATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { nameProblem } from '../../utils/name';
import { uploadOrganizationImage } from '../../utils/uploadOrganizationImage';
import { localePath, tr, msg } from '../../i18n';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';
import NameInput from '../common/NameInput';
import { buyerOrgInputs } from './buyerOrgInputs';
import { buyerOrgSave } from './buyerOrgSave';
import { useBuyerOrgMutation } from './useBuyerOrgMutation';
import { useBuyerOrgData } from './useBuyerOrgData';
import { useBuyerOrgForm } from './useBuyerOrgForm';
import { BuyerOrgFields } from './BuyerOrgFields';
import { BuyerOrgLogo } from './BuyerOrgLogo';
import { BuyerOrgCard } from './BuyerOrgCard';

/* ═══════════════════════════════════════════════════════════
   Organization Tab (Edit Only)
   ═══════════════════════════════════════════════════════════ */
export function BuyerOrganizationTab() {
  const {
    successTimeoutRef,
    isEditMode,
    logoFile,
    setFormData,
    logoPreview,
    setLogoPreview,
    setShowSuccessMessage,
    setIsCreated,
    orgExistedBeforeSaveRef,
    setIsEditMode,
    setLogoFile,
    formData,
    setIsUploadingLogo,
    fileInputRef,
    showSuccessMessage,
    isCreated,
    isUploadingLogo,
  } = useBuyerOrgForm();

  const {
    refetch,
    getImageUrl,
    organizationExists,
    orgLoading,
  } = useBuyerOrgData({ successTimeoutRef, isEditMode, logoFile, setFormData, logoPreview, setLogoPreview });

  const {
    isCreating,
    createOrg,
    handleInputChange,
  } = useBuyerOrgMutation({ setShowSuccessMessage, setIsCreated, orgExistedBeforeSaveRef, setIsEditMode, setLogoFile, refetch, successTimeoutRef, isEditMode, setFormData });


  const {
    handleSave,
  } = buyerOrgSave({ isCreating, formData, logoFile, setIsUploadingLogo, setFormData, setLogoPreview, getImageUrl, setLogoFile, orgExistedBeforeSaveRef, organizationExists, createOrg });

  const {
    getInitials,
    handleLogoSelect,
  } = buyerOrgInputs({ isEditMode, fileInputRef, logoPreview, setLogoFile, setLogoPreview });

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

      {isEditMode && (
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
      )}
    </div>
  );
}
