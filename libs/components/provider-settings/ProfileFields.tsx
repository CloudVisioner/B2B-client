import { tr } from '../../i18n';
import { PROFILE_USER_DESCRIPTION_MAX, PROFILE_USER_NICK_MAX } from '../../utils/profileLimits';
import NameInput from '../common/NameInput';
import NumericInput from '../common/NumericInput';
import { useProfileForm } from './useProfileForm';
import { profileInputHandlers } from './profileInputHandlers';

interface ProfileFieldsProps {
  formData: ReturnType<typeof useProfileForm>['formData'];
  handleInputChange: ReturnType<typeof profileInputHandlers>['handleInputChange'];
  isEditMode: ReturnType<typeof useProfileForm>['isEditMode'];
}

export function ProfileFields({ formData, handleInputChange, isEditMode }: ProfileFieldsProps) {
  return (
    <div className="flex-1 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Full Name')}
              </label>
              <input
                type="text"
          value={formData.providerFullName}
          onChange={(e) => handleInputChange('providerFullName', e.target.value)}
          placeholder={tr('John Doe')}
          maxLength={PROFILE_USER_DESCRIPTION_MAX}
                disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Display Name')}{' '}<span className="text-red-400">*</span>
              </label>
              <NameInput
                type="text"
          value={formData.providerDisplayName}
          onChange={(e) => handleInputChange('providerDisplayName', e.target.value)}
          placeholder={tr('johndoe')}
          maxLength={PROFILE_USER_NICK_MAX}
                disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
              />
            </div>
      <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Email')}{' '}<span className="text-red-400">*</span>
              </label>
              <input
          type="email"
          value={formData.providerEmail}
          onChange={(e) => handleInputChange('providerEmail', e.target.value)}
          placeholder="john@example.com"
                disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
              />
            </div>
      <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Phone')}
              </label>
        <NumericInput
          phone
          value={formData.providerPhone}
          onValueChange={(v) => handleInputChange('providerPhone', v)}
          placeholder="+1234567890"
                disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
              />
            </div>
    </div>
  );
}
