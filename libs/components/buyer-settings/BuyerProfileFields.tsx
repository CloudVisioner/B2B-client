import { tr } from '../../i18n';
import NameInput from '../common/NameInput';
import { PROFILE_USER_DESCRIPTION_MAX, PROFILE_USER_NICK_MAX } from '../../utils/profileLimits';
import NumericInput from '../common/NumericInput';
import { useBuyerProfileForm } from './useBuyerProfileForm';

interface BuyerProfileFieldsProps {
  formData: ReturnType<typeof useBuyerProfileForm>['formData'];
  handleInputChange: (field: string, value: string) => void;
  isEditMode: ReturnType<typeof useBuyerProfileForm>['isEditMode'];
}

export function BuyerProfileFields({ formData, handleInputChange, isEditMode }: BuyerProfileFieldsProps) {
  return (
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
  );
}
