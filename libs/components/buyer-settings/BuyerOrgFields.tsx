import { tr, msg } from '../../i18n';
import NameInput from '../common/NameInput';
import { useBuyerOrgForm } from './useBuyerOrgForm';
import { useBuyerOrgMutation } from './useBuyerOrgMutation';

type BuyerOrgFieldsProps =
  Pick<ReturnType<typeof useBuyerOrgForm>, 'formData' | 'isEditMode'>
  & { handleInputChange: ReturnType<typeof useBuyerOrgMutation>['handleInputChange'] };

function BuyerCompanyNameField({ formData, handleInputChange, isEditMode }: Pick<BuyerOrgFieldsProps, 'formData' | 'handleInputChange' | 'isEditMode'>) {
  return (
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
  );
}

export function BuyerOrgFields({ formData, handleInputChange, isEditMode }: BuyerOrgFieldsProps) {
  return (
    <div className="flex-1 grid grid-cols-2 gap-6">
      <BuyerCompanyNameField formData={formData} handleInputChange={handleInputChange} isEditMode={isEditMode} />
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
  );
}
