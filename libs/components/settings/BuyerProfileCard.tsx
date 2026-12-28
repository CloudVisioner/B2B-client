import { tr } from '../../i18n';
import { BuyerProfilePhoto } from './BuyerProfilePhoto';
import { BuyerProfileFields } from './BuyerProfileFields';
import { useBuyerProfileForm } from './useBuyerProfileForm';
import { useBuyerProfileData } from './useBuyerProfileData';

interface BuyerProfileCardProps {
  isEditMode: ReturnType<typeof useBuyerProfileForm>['isEditMode'];
  setIsEditMode: ReturnType<typeof useBuyerProfileForm>['setIsEditMode'];
  refetchProfile: ReturnType<typeof useBuyerProfileData>['refetchProfile'];
  imagePreview: ReturnType<typeof useBuyerProfileForm>['imagePreview'];
  isUploadingImage: ReturnType<typeof useBuyerProfileForm>['isUploadingImage'];
  getInitials: (name: string) => string;
  formData: ReturnType<typeof useBuyerProfileForm>['formData'];
  currentUser: any;
  fileInputRef: ReturnType<typeof useBuyerProfileForm>['fileInputRef'];
  handleImageSelect: any;
  handleRemoveImage: () => void;
  handleInputChange: (field: string, value: string) => void;
}

export function BuyerProfileCard({ isEditMode, setIsEditMode, refetchProfile, imagePreview, isUploadingImage, getInitials, formData, currentUser, fileInputRef, handleImageSelect, handleRemoveImage, handleInputChange }: BuyerProfileCardProps) {
  return (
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
        <BuyerProfilePhoto
          imagePreview={imagePreview}
          isUploadingImage={isUploadingImage}
          getInitials={getInitials}
          formData={formData}
          currentUser={currentUser}
          isEditMode={isEditMode}
          fileInputRef={fileInputRef}
          handleImageSelect={handleImageSelect}
          handleRemoveImage={handleRemoveImage}
        />

        {/* Fields */}
        <BuyerProfileFields formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
      </div>
    </div>
  );
}
