import { Category, SubCategory, Urgency } from '../../graphql/schema.generated';
import { tr } from '../../i18n';
import React, { useState, useEffect } from 'react';
import { oneOf } from '../../graphql/oneOf';
import { firstAmount } from './requestDisplay';
import { showToast } from '../../utils/toast';
import { EditServiceRequestModalProps, EditFormData, EditRequestFields } from '@/libs/components/service-requests/EditRequestFields';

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
