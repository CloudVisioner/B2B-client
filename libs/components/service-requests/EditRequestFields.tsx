/** The form fields of the edit-request window. */
import { Category, SubCategory, Urgency } from '../../graphql/schema.generated';
import { tr, currency } from '../../i18n';
import { ServiceRequest } from './types';
import React from 'react';
import { oneOf } from '../../graphql/oneOf';
import { CATEGORIES, subOptions } from '../../utils/categories';
import NumericInput from '../common/NumericInput';
import { deadlineBounds } from '../../utils/deadline';
import { codeLabel } from '../../i18n/labels';
import { SkillsField } from './SkillsField';

/* ═══════════════════════════════════════════════════════════
   Premium Edit Modal Component
   ═══════════════════════════════════════════════════════════ */
export interface EditFormData {
  title: string;
  category: Category | '';
  subcategory: SubCategory | '';
  budgetRange: string;
  deadline: string;
  description: string;
  skills: string[];
  urgency: Urgency;
}

export type EditServiceRequestModalProps =
  {
    request: ServiceRequest; isOpen: boolean; onClose: () => void; onSave: (formData: EditFormData) => Promise<void>;
    isSaving: boolean;
  };

function EditServiceRequestModalDescription({ formData, update, isSaving }: Pick<EditServiceRequestModalProps, 'isSaving'> & Record<'formData' | 'update', any>) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
        {tr('Description')}{' '}<span className="text-red-400">*</span>
      </label>
      <textarea
        rows={8}
        value={formData.description}
        onChange={(e) => update('description', e.target.value)}
        placeholder={tr('Describe the scope of work, deliverables, and any special requirements...')}
        className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 resize-y placeholder:text-slate-300"
        required
        disabled={isSaving}
      />
      <p className="text-xs text-slate-400 mt-1.5 text-right">{formData.description.length} / 2000</p>
    </div>
  );
}

function EditServiceRequestModalUrgency({ update, isSaving, formData }: Pick<EditServiceRequestModalProps, 'isSaving'> & Record<'update' | 'formData', any>) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
        {tr('Urgency')}
      </label>
      <div className="flex gap-2">
        {Object.values(Urgency).map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => update('urgency', u)}
            disabled={isSaving}
            className={`flex-1 py-3 rounded-lg text-sm font-bold capitalize transition-all border ${
              formData.urgency === u
                ? u === Urgency.CRITICAL
                  ? 'bg-red-50 text-red-700 border-red-200 shadow-sm'
                  : u === Urgency.URGENT
                    ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {codeLabel('urgency', u)}
          </button>
        ))}
      </div>
    </div>
  );
}

function EditServiceRequestModalBudgetDeadline({ formData, update, isSaving }: Pick<EditServiceRequestModalProps, 'isSaving'> & Record<'formData' | 'update', any>) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          {tr('Budget Range')}{' '}<span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">{currency()}</span>
          <NumericInput
            value={formData.budgetRange}
            onValueChange={(v) => update('budgetRange', v)}
            placeholder="3500"
            className="w-full border border-slate-200 rounded-lg pl-14 pr-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 placeholder:text-slate-300"
            required
            disabled={isSaving}
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          {tr('Deadline')}{' '}<span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          min={deadlineBounds().min}
          max={deadlineBounds().max}
          value={formData.deadline}
          onChange={(e) => update('deadline', e.target.value)}
          className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
          required
          disabled={isSaving}
        />
      </div>
    </div>
  );
}

function EditServiceRequestModalCategorySubcategory({ formData, update, isSaving }: Pick<EditServiceRequestModalProps, 'isSaving'> & Record<'formData' | 'update', any>) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          {tr('Category')}{' '}<span className="text-red-400">*</span>
        </label>
        <select
          value={formData.category}
          onChange={(e) => {
            update('category', oneOf(Category, e.target.value, '' as const));
            update('subcategory', '');
            update('skills', []);
          }}
          className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
          required
          disabled={isSaving}
        >
          <option value="">{tr('Select Category')}</option>
          {CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {tr(label)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          {tr('Subcategory')}
        </label>
        <select
          value={formData.subcategory}
          onChange={(e) => update('subcategory', oneOf(SubCategory, e.target.value, '' as const))}
          className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
          disabled={!formData.category || isSaving}
        >
          <option value="">{tr('Select Subcategory')}</option>
          {subOptions(formData.category).map(({ value, label }) => (
            <option key={value} value={value}>
              {tr(label)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

type EditRequestFieldsProps = Pick<EditServiceRequestModalProps, 'isSaving'>
  & Record<'handleSubmit' | 'formData' | 'update', any>
  & { removeSkill: (skill: string) => void; skillInput: string; setSkillInput: React.Dispatch<React.SetStateAction<string>>; addSkill: (skill: string) => void };

export function EditRequestFields({ handleSubmit, formData, update, isSaving, removeSkill, skillInput, setSkillInput, addSkill }: EditRequestFieldsProps) {
  return (
    <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-6">
      <div className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            {tr('Request Title')}{' '}<span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder={tr('e.g. Web Design & Brand Identity Refresh')}
            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 placeholder:text-slate-300"
            required
            disabled={isSaving}
          />
        </div>

        {/* Category & Subcategory */}
        <EditServiceRequestModalCategorySubcategory formData={formData} update={update} isSaving={isSaving} />

        {/* Budget & Deadline */}
        <EditServiceRequestModalBudgetDeadline formData={formData} update={update} isSaving={isSaving} />

        {/* Urgency */}
        <EditServiceRequestModalUrgency update={update} isSaving={isSaving} formData={formData} />

        {/* Description */}
        <EditServiceRequestModalDescription formData={formData} update={update} isSaving={isSaving} />

        {/* Skills */}
        <SkillsField
          formData={formData}
          isSaving={isSaving}
          removeSkill={removeSkill}
          skillInput={skillInput}
          setSkillInput={setSkillInput}
          addSkill={addSkill}
        />
      </div>
    </form>
  );
}
