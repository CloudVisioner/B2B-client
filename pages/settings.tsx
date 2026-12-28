import NumericInput from '../libs/components/common/NumericInput';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useMutation, useQuery } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getJwtToken, updateUserInfo, decodeJWT } from '../libs/auth';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { Header } from '../libs/components/dashboard/Header';
import { CREATE_ORGANIZATION, UPDATE_MY_PROFILE, CHANGE_MY_PASSWORD, UPLOAD_PROFILE_IMAGE } from '../apollo/user/mutation';
import { GET_BUYER_ORGANIZATION, GET_MY_PROFILE } from '../apollo/user/query';
import { getHeaders } from '../apollo/utils';
import {
  clampUserDescription,
  clampUserNick,
  getUserNickValidationError,
  PROFILE_USER_DESCRIPTION_MAX,
  PROFILE_USER_NICK_MAX,
} from '../libs/utils';
import { uploadOrganizationImage } from '../libs/utils/uploadOrganizationImage';
import { GRAPHQL_URL } from '@/config/urls';
import { getUploadErrorMessage } from '@/libs/utils/uploadError';
import { showInitialsOnError } from '@/libs/utils/initialsAvatar';
import { localePath, tr, msg } from '../libs/i18n';
import { nameProblem } from '../libs/utils/name';
import NameInput from '../libs/components/common/NameInput';

/* ═══════════════════════════════════════════════════════════
   Tab definitions
   ═══════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'organization', label: msg('Organization'), icon: 'business' },
  { id: 'profile', label: msg('Profile'), icon: 'person' },
] as const;

type TabId = (typeof TABS)[number]['id'];

/* ═══════════════════════════════════════════════════════════
   Organization Tab (Edit Only)
   ═══════════════════════════════════════════════════════════ */
function OrganizationTab() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orgExistedBeforeSaveRef = useRef(false);
  const [formData, setFormData] = useState({
    orgName: '',
    industry: '',
    location: '',
    description: '',
    logoUrl: '',
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
    };
  }, []);

  const { data: orgData, loading: orgLoading, refetch } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    onCompleted: (data) => {
      if (data?.getBuyerOrganization) {
        const org = data.getBuyerOrganization;
        // organizationImage is now a string, not an array
        // ✅ Safety check: ensure it's always a string, even if backend returns array
        let logoUrl = '';
        if (Array.isArray(org.organizationImage)) {
          logoUrl = org.organizationImage[0] || '';
        } else {
          logoUrl = org.organizationImage || '';
        }
        
        if (!isEditMode && !logoFile) {
          setFormData({
            orgName: org.organizationName || '',
            industry: org.organizationIndustry || '',
            location: org.organizationLocation || org.organizationCountry || '',
            description: org.organizationDescription || '',
            logoUrl: logoUrl,
          });
          
          if (logoUrl) {
            if (logoPreview && logoPreview.startsWith('blob:')) {
              URL.revokeObjectURL(logoPreview);
            }
            const fullImageUrl = getImageUrl(logoUrl);
            setLogoPreview(fullImageUrl);
          } else if (!logoFile) {
            setLogoPreview('');
          }
        }
      }
    },
  });

  const organizationExists = orgData?.getBuyerOrganization?._id;

  // NOTE: Removed redundant useEffect that duplicated onCompleted logic above.
  // The onCompleted callback already handles populating formData and logoPreview
  // when orgData loads. Having both caused double state updates.

  const [createOrg, { loading: isCreating }] = useMutation(CREATE_ORGANIZATION, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [{ query: GET_BUYER_ORGANIZATION }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      setShowSuccessMessage(true);
      setIsCreated(!orgExistedBeforeSaveRef.current);
      setIsEditMode(false);
      setLogoFile(null);
      void refetch();

      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => {
        setShowSuccessMessage(false);
        setIsCreated(false);
      }, 3000);
    },
    onError: (error: unknown) => {
      console.error('Error saving buyer organization:', error);
    },
  });

  const handleInputChange = (field: string, value: string | string[]) => {
    if (!isEditMode) return;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };


  const handleSave = async () => {
    if (isCreating) return;
    if (!formData.orgName || !formData.industry || !formData.location || !formData.description?.trim()) {
      console.warn('Buyer org save: missing required fields');
      return;
    }
    if (nameProblem(formData.orgName)) return; // shown under the field

    try {
      /** Same as provider settings: multipart upload returns a string path/URL only (never send `File` to the mutation). */
      let organizationImageUrlFromUpload: string | undefined;

      if (logoFile) {
        setIsUploadingLogo(true);
        try {
          const uploaded = await uploadOrganizationImage(logoFile);
          const urlString = typeof uploaded === 'string' ? uploaded.trim() : '';
          if (!urlString) {
            console.error('Buyer org logo upload: empty URL from server');
            return;
          }
          organizationImageUrlFromUpload = urlString;
          setFormData((prev) => ({ ...prev, logoUrl: urlString }));
          setLogoPreview(getImageUrl(urlString));
          setLogoFile(null);
        } catch (error: unknown) {
          console.error('Error uploading buyer organization logo:', error);
          return;
        } finally {
          setIsUploadingLogo(false);
        }
      }

      const locationValue = formData.location.trim();
      const input: {
        organizationName: string;
        organizationIndustry: string;
        organizationLocation: string;
        organizationDescription: string;
        organizationImage?: string;
      } = {
        organizationName: formData.orgName.trim(),
        organizationIndustry: formData.industry,
        organizationLocation: locationValue,
        organizationDescription: formData.description.trim(),
      };

      if (organizationImageUrlFromUpload) {
        input.organizationImage = organizationImageUrlFromUpload;
      }

      orgExistedBeforeSaveRef.current = !!organizationExists;
      await createOrg({
        variables: { input },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'OR';
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode) return;
    const image = e.target.files?.[0];
    if (!image) return;
    if (!image.type.match(/^image\/(jpg|jpeg|png|webp)$/i)) {
      console.warn('Buyer org logo: invalid file type');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      console.warn('Buyer org logo: file too large');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(image);
    const previewUrl = URL.createObjectURL(image);
    setLogoPreview(previewUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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

          <div className="flex-1 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Company Name')}{' '}<span className="text-red-400">*</span>
              </label>
              <NameInput
                type="text"
                value={formData.orgName}
                onChange={(e) => handleInputChange('orgName', e.target.value)}
                placeholder={tr('ABC Corporation')}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Industry/Category')}{' '}<span className="text-red-400">*</span>
              </label>
              <select
                value={formData.industry}
                onChange={(e) => handleInputChange('industry', e.target.value)}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              >
                <option value="">{tr('Select Industry')}</option>
                <option value={msg('Technology & Software')}>{tr('Technology & Software')}</option>
                <option value={msg('Finance & Banking')}>{tr('Finance & Banking')}</option>
                <option value={msg('Healthcare')}>{tr('Healthcare')}</option>
                <option value="E-Commerce">{tr('E-Commerce')}</option>
                <option value={msg('Manufacturing')}>{tr('Manufacturing')}</option>
                <option value={msg('Retail')}>{tr('Retail')}</option>
                <option value={msg('Education')}>{tr('Education')}</option>
                <option value={msg('Real Estate')}>{tr('Real Estate')}</option>
                <option value={msg('Other')}>{tr('Other')}</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Location')}{' '}<span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder={tr('Busan, South Korea')}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Description')}
              </label>
              <textarea
                rows={12}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder={tr('Provide a detailed description of your organization, including what you do, your mission, values, and any other relevant information that would help service providers understand your business...')}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 resize-y min-h-[300px] disabled:bg-white disabled:cursor-not-allowed"
              />
              <p className="text-xs text-slate-400 mt-1.5 text-right">
                {tr('{n} / 2000 characters', { n: formData.description.length })}
              </p>
            </div>
          </div>
        </div>
      </div>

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

/* ═══════════════════════════════════════════════════════════
   Profile Tab
   ═══════════════════════════════════════════════════════════ */
function ProfileTab() {
  const currentUser = useReactiveVar(userVar);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  
  const [formData, setFormData] = useState({
    userNick: '',
    userEmail: '',
    userPhone: '',
    userDescription: '',
    userImage: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Ref to track the latest blob URL for cleanup on unmount
  const imageBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (passwordTimeoutRef.current) {
        clearTimeout(passwordTimeoutRef.current);
        passwordTimeoutRef.current = null;
      }
      // Revoke any outstanding blob URL on unmount
      if (imageBlobUrlRef.current) {
        URL.revokeObjectURL(imageBlobUrlRef.current);
        imageBlobUrlRef.current = null;
      }
    };
  }, []);

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL (same logic as dashboard Header)
    const apiUrl =
      GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  // Get userId from multiple sources - userVar or JWT token
  const getUserIdFromToken = (): string | null => {
    const token = getJwtToken();
    if (token) {
      try {
        const claims = decodeJWT(token);
        return claims?._id || claims?.userId || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  const userIdFromVar = currentUser?._id && currentUser._id.trim() && currentUser._id.length === 24 ? currentUser._id : null;
  const userIdFromToken = getUserIdFromToken();
  const validUserId = userIdFromVar || (userIdFromToken && userIdFromToken.trim() && userIdFromToken.length === 24 ? userIdFromToken : null);
  
  const { data: profileData, loading: profileLoading, refetch: refetchProfile } = useQuery(GET_MY_PROFILE, {
    skip: !isLoggedIn() || !validUserId,
    variables: { userId: validUserId || '' },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    notifyOnNetworkStatusChange: false,
    onCompleted: (data) => {
      if (data?.getUser && !isEditMode && !imageFile) {
        const user = data.getUser;
        setFormData({
          userNick: clampUserNick(user.userNick || ''),
          userEmail: user.userEmail || '',
          userPhone: user.userPhone || '',
          userDescription: clampUserDescription(user.userDescription || ''),
          userImage: user.userImage || '',
        });
        if (user.userImage) {
          // Revoke any blob URL before switching to server URL
          if (imageBlobUrlRef.current) {
            URL.revokeObjectURL(imageBlobUrlRef.current);
            imageBlobUrlRef.current = null;
          }
          setImagePreview(getImageUrl(user.userImage));
        } else {
          setImagePreview('');
        }
      }
    },
  });

  // NOTE: Removed redundant useEffect that duplicated onCompleted logic above.
  // The onCompleted callback already handles populating formData and imagePreview
  // when profileData loads. Having both caused double state updates.

  const [updateProfile, { loading: isUpdatingProfile }] = useMutation(UPDATE_MY_PROFILE, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    refetchQueries: [
      {
        query: GET_MY_PROFILE,
        variables: { userId: validUserId || '' },
      },
    ],
    awaitRefetchQueries: true,
    onCompleted: async (data) => {
      setShowSuccessMessage(true);
      setIsEditMode(false);
      setImageFile(null);
      
      // Update userVar with new profile data including image
      if (data?.updateUser) {
        const updatedUser = data.updateUser;
        const currentUserData = userVar();
        
        // Update userVar with new data, preserving existing fields
        userVar({
          ...currentUserData,
          userNick: updatedUser.userNick || currentUserData.userNick,
          userEmail: updatedUser.userEmail || currentUserData.userEmail,
          userPhone: updatedUser.userPhone || currentUserData.userPhone,
          userImage: updatedUser.userImage || currentUserData.userImage,
          userDescription: updatedUser.userDescription || currentUserData.userDescription,
          accessToken: updatedUser.accessToken || currentUserData.accessToken,
        });
        
        // Also update JWT token if new one is provided
        if (updatedUser.accessToken) {
          updateUserInfo(updatedUser.accessToken);
        }
      }
      
      // Refetch profile to ensure data is up to date
      await refetchProfile();

      if (passwordTimeoutRef.current) clearTimeout(passwordTimeoutRef.current);
      passwordTimeoutRef.current = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    },
    onError: (error: any) => {
      console.error('Error updating profile:', error);
      const text =
        error?.graphQLErrors?.map((e: { message: string }) => e.message).join(' ') ||
        error?.message ||
        tr('Failed to update profile. Please try again.');
      alert(text);
    },
  });

  const [changePassword, { loading: isChangingPassword }] = useMutation(CHANGE_MY_PASSWORD, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    onCompleted: () => {
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordSection(false);
      alert(tr('Password changed successfully!'));
    },
    onError: (error) => {
      console.error('Error changing password:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to change password. Please try again.');
      alert(errorMessage);
    },
  });

  const handleInputChange = (field: string, value: string) => {
    if (!isEditMode) return;
    let next = value;
    if (field === 'userNick') next = value.slice(0, PROFILE_USER_NICK_MAX);
    if (field === 'userDescription') next = value.slice(0, PROFILE_USER_DESCRIPTION_MAX);
    setFormData((prev) => ({ ...prev, [field]: next }));
  };

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode) return;
    const image = e.target.files?.[0];
    if (!image) return;
    if (!image.type.match(/^image\/(jpg|jpeg|png|webp)$/i)) {
      alert(tr('Please upload a valid image file (JPG, PNG, or WebP)'));
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      alert(tr('Image size must be less than 5MB'));
      return;
    }
    // Revoke previous blob URL to prevent memory leak
    if (imageBlobUrlRef.current) {
      URL.revokeObjectURL(imageBlobUrlRef.current);
      imageBlobUrlRef.current = null;
    }
    setImageFile(image);
    const previewUrl = URL.createObjectURL(image);
    imageBlobUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadImageToBackend = async (file: File): Promise<string> => {
    const formData = new FormData();
    const token = getJwtToken();
    const apiUrl = GRAPHQL_URL;
    formData.append('operations', JSON.stringify({
      query: `mutation UploadProfileImage($file: Upload!, $target: String!) {
        imageUploader(file: $file, target: $target)
      }`,
      variables: { file: null, target: 'user' }
    }));
    formData.append('map', JSON.stringify({ '0': ['variables.file'] }));
    formData.append('0', file);
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'apollo-require-preflight': 'true',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    if (!response.ok) {
      throw new Error(await getUploadErrorMessage(response));
    }
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0]?.message || msg('Upload failed'));
    }
    const uploadedUrl = result.data?.imageUploader;
    if (!uploadedUrl) {
      throw new Error(msg('No URL returned from upload'));
    }
    return uploadedUrl;
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  const handleSave = async () => {
    if (!formData.userNick || !formData.userEmail) {
      alert(tr('Please fill in all required fields (Display Name, Email).'));
      return;
    }

    const nickErr = getUserNickValidationError(formData.userNick);
    if (nickErr) {
      alert(nickErr);
      return;
    }

    // Get user ID from multiple sources as fallback
    const getUserIdFromToken = (): string | null => {
      const token = getJwtToken();
      if (token) {
        try {
          const claims = decodeJWT(token);
          return claims?._id || claims?.userId || null;
        } catch (e) {
          return null;
        }
      }
      return null;
    };

    const userIdToSave = profileData?.getUser?._id || 
                         currentUser?._id || 
                         getUserIdFromToken();
    
    if (!userIdToSave) {
      console.error('User ID not found:', { 
        profileData: profileData?.getUser?._id, 
        currentUser: currentUser?._id,
        currentUserFull: currentUser 
      });
      alert(tr('User ID not found. Please refresh the page and try again.'));
      return;
    }

    try {
      let imageUrl = formData.userImage;
      if (imageFile) {
        setIsUploadingImage(true);
        try {
          imageUrl = await uploadImageToBackend(imageFile);
        } catch (error: any) {
          console.error('Error uploading image:', error);
          alert(tr('Failed to upload image: {value}', { value: error.message || tr('Please try again') }));
          setIsUploadingImage(false);
          return;
        } finally {
          setIsUploadingImage(false);
        }
      }

      const nick = clampUserNick(formData.userNick);
      const bio = clampUserDescription(formData.userDescription);

      const updateInput: any = {
        _id: userIdToSave,
        userNick: nick,
        userEmail: formData.userEmail.trim(),
      };

      if (formData.userPhone.trim()) {
        updateInput.userPhone = formData.userPhone.trim();
      }

      if (bio.length > 0) {
        updateInput.userDescription = bio;
      }

      if (imageUrl) {
        updateInput.userImage = imageUrl;
      }

      await updateProfile({
        variables: { input: updateInput },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      alert(tr('Please fill in all password fields.'));
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert(tr('New password and confirm password do not match.'));
      return;
    }

    if (passwordData.newPassword.length < 5 || passwordData.newPassword.length > 64) {
      alert(tr('New password must be between 5 and 64 characters.'));
      return;
    }

    try {
      await changePassword({
        variables: {
          input: {
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
          },
        },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  const handleRemoveImage = () => {
    if (!isEditMode) return;
    if (imageBlobUrlRef.current) {
      URL.revokeObjectURL(imageBlobUrlRef.current);
      imageBlobUrlRef.current = null;
    }
    setImageFile(null);
    setImagePreview('');
    setFormData((prev) => ({ ...prev, userImage: '' }));
  };

  if (profileLoading) {
    return (
      <div className="space-y-8">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-400 animate-spin text-4xl">sync</span>
          <p className="text-sm text-slate-500 mt-4">{tr('Loading profile...')}</p>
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
              <p className="text-xs text-emerald-50">{tr('Profile updated successfully')}</p>
            </div>
            <button onClick={() => setShowSuccessMessage(false)} className="ml-auto text-white/80 hover:text-white">
              <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}

      {/* Avatar & Personal Info */}
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{tr('Personal Information')}</h3>
            <p className="text-sm text-slate-500 mt-0.5">{tr('Update your personal details and profile photo')}</p>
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
                refetchProfile();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-lg">close</span>
              {tr('Cancel')}
            </button>
          )}
        </div>

        <div className="flex items-start gap-8">
          {/* Photo */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              {imagePreview ? (
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-slate-200 bg-slate-100 shadow-lg">
                  <img
                    src={imagePreview}
                    alt={tr('Profile')}
                    className="block h-full w-full min-h-0 object-cover object-center"
                  />
                  {isUploadingImage && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span translate="no" className="notranslate material-symbols-outlined text-white animate-spin">sync</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-200" style={{ display: 'flex' }}>
                  {getInitials(formData.userNick || currentUser?.userNick || msg('User'))}
                </div>
              )}
              {isEditMode && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors"
                >
                  <span translate="no" className="notranslate material-symbols-outlined text-slate-500 text-sm">photo_camera</span>
                </button>
              )}
            </div>
            {isEditMode && (
              <>
                <input ref={fileInputRef} type="file" hidden onChange={handleImageSelect} accept="image/jpg, image/jpeg, image/png, image/webp" disabled={isUploadingImage} />
                <button
                  onClick={handleRemoveImage}
                  className="text-xs font-bold text-red-500 hover:underline"
                  disabled={!imagePreview}
                >
                  {tr('Remove')}
                </button>
              </>
            )}
          </div>

          {/* Fields */}
          <div className="flex-1 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Display Name')}{' '}<span className="text-red-400">*</span>
              </label>
              <NameInput
                type="text"
                value={formData.userNick}
                onChange={(e) => handleInputChange('userNick', e.target.value)}
                placeholder={tr('John Doe')}
                maxLength={PROFILE_USER_NICK_MAX}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {tr('Email Address')}{' '}<span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                value={formData.userEmail}
                onChange={(e) => handleInputChange('userEmail', e.target.value)}
                placeholder="john@example.com"
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{tr('Phone Number')}</label>
              <NumericInput
                phone
                value={formData.userPhone}
                onValueChange={(v) => handleInputChange('userPhone', v)}
                placeholder="+1 (555) 000-0000"
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 disabled:bg-white disabled:cursor-not-allowed"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{tr('Bio / Description')}</label>
              <textarea
                rows={4}
                value={formData.userDescription}
                onChange={(e) => handleInputChange('userDescription', e.target.value)}
                placeholder={tr('Tell us about yourself...')}
                maxLength={PROFILE_USER_DESCRIPTION_MAX}
                disabled={!isEditMode}
                className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 resize-y disabled:bg-white disabled:cursor-not-allowed"
              />
              <p className="text-xs text-slate-400 mt-1 text-right">
                {formData.userDescription.length}/{PROFILE_USER_DESCRIPTION_MAX}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Password Section (Optional) */}
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{tr('Security')}</h3>
            <p className="text-sm text-slate-500 mt-0.5">{tr('Change your password (optional)')}</p>
          </div>
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">{showPasswordSection ? 'expand_less' : 'expand_more'}</span>
            {showPasswordSection ? tr('Hide') : tr('Change Password')}
          </button>
        </div>
        
        {showPasswordSection && (
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-sm">
                  {showPasswords ? 'visibility_off' : 'visibility'}
                </span>
                {showPasswords ? tr('Hide passwords') : tr('Show passwords')}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{tr('Current Password')}</label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{tr('New Password')}</label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-400"
                />
                <p className="text-xs text-slate-400 mt-1">{tr('5-64 characters')}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{tr('Confirm New Password')}</label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-400"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleChangePassword}
                disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
              >
                {isChangingPassword ? (
                  <>
                    <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
                    {tr('Changing...')}
                  </>
                ) : (
                  <>
                    <span translate="no" className="notranslate material-symbols-outlined text-lg">lock</span>
                    {tr('Update Password')}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {isEditMode && (
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isUpdatingProfile || isUploadingImage || !formData.userNick || !formData.userEmail}
            className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
          >
            {isUpdatingProfile || isUploadingImage ? (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
                {isUploadingImage ? tr('Uploading Image...') : tr('Saving...')}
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

export default function SettingsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const tabParam = router.query.tab as string;
  const [activeTab, setActiveTab] = useState<TabId>(tabParam && TABS.find(t => t.id === tabParam) ? (tabParam as TabId) : 'organization');

  useEffect(() => {
    if (tabParam && TABS.find(t => t.id === tabParam)) {
      setActiveTab(tabParam as TabId);
    }
  }, [tabParam]);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login');
  }, [router]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }
  if (!isLoggedIn()) return null;

  const renderTab = () => {
    switch (activeTab) {
      case 'organization': return <OrganizationTab />;
      case 'profile': return <ProfileTab />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={tr('Settings')} />
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
          <div className="max-w-5xl mx-auto px-10 py-10">
            {/* Title */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{tr('Settings')}</h1>
              <p className="text-sm text-slate-500 font-medium mt-1">{tr('Manage your account, organization, and preferences')}</p>
            </div>

            {/* Tab bar */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1.5 mb-8">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-[var(--primary)] text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span translate="no"
                    className="notranslate material-symbols-outlined text-lg"
                    style={activeTab === tab.id ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {tab.icon}
                  </span>
                  {tr(tab.label)}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {renderTab()}

            {/* Management Footer */}
            <div className="flex flex-wrap items-center gap-4 pt-10 mt-10 border-t border-[var(--border)]">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
              <button
                onClick={() => router.push('/marketplace')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">groups</span>
                {tr('Browse Talent')}
              </button>
              <button
                onClick={() => router.push('/organizations')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
                {tr('Manage Organizations')}
              </button>
              <button
                onClick={() => router.push('/help-support')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
                {tr('Help & Support')}
              </button>
            </div>
            <div className="pb-8 mt-4">
              <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
