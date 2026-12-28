import { tr } from '../../i18n';
import NameInput from '../common/NameInput';
import NumericInput from '../common/NumericInput';
import { useOrganizationForm } from './useOrganizationForm';
import { organizationInputHandlers } from './organizationInputHandlers';

type OrganizationFieldsProps =
  Pick<ReturnType<typeof useOrganizationForm>, 'formData' | 'isEditMode'>
  & { handleInputChange: ReturnType<typeof organizationInputHandlers>['handleInputChange'] };

function OrganizationFieldsOrganizationName({ formData, handleInputChange, isEditMode }: Pick<OrganizationFieldsProps, 'formData' | 'handleInputChange' | 'isEditMode'>) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        {tr('Organization Name')}{' '}<span className="text-red-400">*</span>
      </label>
      <NameInput
        type="text"
        value={formData.organizationName}
        onChange={(e) => handleInputChange('organizationName', e.target.value)}
        placeholder={tr('Tech Solutions Inc')}
        disabled={!isEditMode}
        className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
      />
    </div>
  );
}

export function OrganizationFields({ formData, handleInputChange, isEditMode }: OrganizationFieldsProps) {
  return (
    <div className="flex-1 grid grid-cols-2 gap-6">
      <OrganizationFieldsOrganizationName formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Contact Email')}
        </label>
        <input
          type="email"
          value={formData.organizationContactEmail}
          onChange={(e) => handleInputChange('organizationContactEmail', e.target.value)}
          placeholder="contact@example.com"
          disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Country')}
        </label>
        <input
          type="text"
          value={formData.organizationCountry}
          onChange={(e) => handleInputChange('organizationCountry', e.target.value)}
          placeholder={tr('USA')}
          disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Starting Budget')}
        </label>
        <NumericInput
          value={formData.startingBudget}
          onValueChange={(v) => handleInputChange('startingBudget', v)}
          placeholder="1000"
          disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
        />
      </div>
      <div className="col-span-2">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          {tr('Organization Description')}
        </label>
        <textarea
          rows={6}
          value={formData.organizationDescription}
          onChange={(e) => handleInputChange('organizationDescription', e.target.value)}
          placeholder={tr('Describe your organization, services, and expertise...')}
          disabled={!isEditMode}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 dark:bg-slate-900/40 resize-y disabled:bg-white dark:disabled:bg-slate-900 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
