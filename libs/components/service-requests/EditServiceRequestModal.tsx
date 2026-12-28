import { Category, SubCategory, Urgency } from '../../graphql/schema.generated';
import { tr, currency } from '../../i18n';
import { ServiceRequest } from './types';
import React, { useState, useEffect } from 'react';
import { oneOf } from '../../graphql/oneOf';
import { firstAmount } from './requestDisplay';
import { showToast } from '../../utils/toast';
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

function EditRequestHeader({ onClose, isSaving }: Pick<EditServiceRequestModalProps, 'onClose' | 'isSaving'>) {
  return (
    <div className="px-8 py-6 border-b border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-indigo-50">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">edit</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{tr('Edit Service Request')}</h2>
              <p className="text-sm text-slate-500 mt-0.5">{tr('Update your request details')}</p>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          disabled={isSaving}
          className="ml-4 p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-2xl">close</span>
        </button>
      </div>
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

type EditRequestFooterProps = Pick<EditServiceRequestModalProps, 'onClose' | 'isSaving'>
  & Record<'handleSubmit' | 'formData', any>;

function EditRequestFooter({ onClose, isSaving, handleSubmit, formData }: EditRequestFooterProps) {
  return (
    <div className="px-8 py-5 border-t border-slate-200 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
      <button
        type="button"
        onClick={onClose}
        disabled={isSaving}
        className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-white rounded-lg transition-colors border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {tr('Cancel')}
      </button>
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={isSaving || !formData.title.trim() || !formData.description.trim()}
        className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
      >
        {isSaving ? (
          <>
            <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">sync</span>
            {tr('Saving...')}
          </>
        ) : (
          <>
            <span translate="no" className="notranslate material-symbols-outlined text-lg">save</span>
            {tr('Save Changes')}
          </>
        )}
      </button>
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

function EditRequestFields({ handleSubmit, formData, update, isSaving, removeSkill, skillInput, setSkillInput, addSkill }: EditRequestFieldsProps) {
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

type UseEditRequestFormArgs = Pick<EditServiceRequestModalProps, 'isOpen' | 'request' | 'isSaving' | 'onClose'>
  & { setFormData: any };

function useEditRequestForm({ isOpen, setFormData, request, isSaving, onClose }: UseEditRequestFormArgs) {
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: request.reqTitle || '',
        category: oneOf(Category, request.reqCategory, '' as const),
        subcategory: oneOf(SubCategory, request.reqSubCategory, '' as const),
        budgetRange: firstAmount(request.reqBudgetRange),
        deadline: request.reqDeadline ? new Date(request.reqDeadline).toISOString().split('T')[0] : '',
        description: request.reqDescription || '',
        skills: request.reqSkillsNeeded || [],
        urgency: oneOf(Urgency, request.reqUrgency, Urgency.NORMAL),
      });
      setSkillInput('');
    }
  }, [isOpen, request]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isSaving, onClose]);

  const update = <K extends keyof EditFormData>(key: K, value: EditFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return { update, setSkillInput, skillInput };
}

export function EditServiceRequestModal({ request, isOpen, onClose, onSave, isSaving }: EditServiceRequestModalProps) {
  const [formData, setFormData] = useState<EditFormData>({
    title: request.reqTitle || '',
    category: oneOf(Category, request.reqCategory, '' as const),
    subcategory: oneOf(SubCategory, request.reqSubCategory, '' as const),
    budgetRange: firstAmount(request.reqBudgetRange),
    deadline: request.reqDeadline ? new Date(request.reqDeadline).toISOString().split('T')[0] : '',
    description: request.reqDescription || '',
    skills: request.reqSkillsNeeded || [],
    urgency: oneOf(Urgency, request.reqUrgency, Urgency.NORMAL),
  });

  const { update, setSkillInput, skillInput } = useEditRequestForm({ isOpen, setFormData, request, isSaving, onClose });

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      update('skills', [...formData.skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    update('skills', formData.skills.filter((s) => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      showToast(tr('Please fill in the title and the description.'), 'error');
      return;
    }
    await onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Premium Header */}
        <EditRequestHeader onClose={onClose} isSaving={isSaving} />

        {/* Scrollable Form Body */}
        <EditRequestFields handleSubmit={handleSubmit} formData={formData} update={update} isSaving={isSaving} removeSkill={removeSkill} skillInput={skillInput} setSkillInput={setSkillInput} addSkill={addSkill} />

        {/* Premium Footer */}
        <EditRequestFooter onClose={onClose} isSaving={isSaving} handleSubmit={handleSubmit} formData={formData} />
      </div>
    </div>
  );
}
