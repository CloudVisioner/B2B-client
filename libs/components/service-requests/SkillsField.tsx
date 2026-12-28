import React from 'react';
import { tr } from '../../i18n';
import { CATEGORY_SKILLS } from './categorySkills';

interface SkillsFieldProps {
  formData: any;
  isSaving: boolean;
  removeSkill: (skill: string) => void;
  skillInput: string;
  setSkillInput: React.Dispatch<React.SetStateAction<string>>;
  addSkill: (skill: string) => void;
}

export function SkillsField({ formData, isSaving, removeSkill, skillInput, setSkillInput, addSkill }: SkillsFieldProps) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
        {tr('Required Skills')}
      </label>
      <div className="flex flex-wrap items-center gap-2 p-3 border border-slate-200 rounded-lg bg-slate-50/50 mb-4 min-h-[48px]">
        {formData.skills.map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100"
          >
            {s}
            {!isSaving && (
              <button
                type="button"
                onClick={() => removeSkill(s)}
                className="hover:text-red-500 transition-colors"
              >
                <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </span>
        ))}
        <input
          type="text"
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addSkill(skillInput);
            }
          }}
          placeholder={formData.skills.length ? tr('Add more...') : tr('Type a skill and press Enter...')}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-300"
          disabled={isSaving}
        />
      </div>
      {formData.category && (
        <div className="flex flex-wrap gap-2">
          {(CATEGORY_SKILLS[formData.category] ?? [])
            .filter((s) => !formData.skills.includes(s))
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addSkill(s)}
                disabled={isSaving}
                className="px-3 py-1.5 border border-dashed border-slate-200 rounded-lg text-xs font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
