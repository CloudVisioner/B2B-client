import { tr } from '../../i18n';
import { categoryLabel } from '../../utils/categories';
import { CATEGORY_EXTRAS } from './jobFormModel';
import { useAiAssistantState } from './useAiAssistantState';
import { useJobFormState } from './useJobFormState';

interface SkillsPickerProps {
  aiFilled: ReturnType<typeof useAiAssistantState>['aiFilled'];
  form: ReturnType<typeof useJobFormState>['form'];
  removeSkill: (skill: string) => void;
  skillInput: ReturnType<typeof useJobFormState>['skillInput'];
  setSkillInput: ReturnType<typeof useJobFormState>['setSkillInput'];
  addSkill: (skill: string) => void;
}

export function SkillsPicker({ aiFilled, form, removeSkill, skillInput, setSkillInput, addSkill }: SkillsPickerProps) {
  return (
    <div className={`bg-white border rounded-xl p-8 ${aiFilled.has('skills') ? 'border-slate-200 ai-filled' : 'border-slate-200'}`}>
      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-[var(--primary)]">sell</span>
        {tr('Required Skills')}
      </h3>
      <p className="text-sm text-slate-500 mb-6">
        {form.category
          ? <>{tr('Skills for')}{' '}<span className="font-bold text-slate-700">{tr(categoryLabel(form.category))}</span>{' '}{tr('— click to add or type your own')}</>
          : tr('Select a category above to see relevant skills')
        }
      </p>

      {/* Chip input */}
      <div className="flex flex-wrap items-center gap-2 p-3 border border-slate-200 rounded-lg bg-slate-50/50 mb-4 min-h-[48px]">
        {form.skills.map((s) => (
          <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100">
            {s}
            <button onClick={() => removeSkill(s)} className="hover:text-red-500 transition-colors">
              <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
            </button>
          </span>
        ))}
        <input
          type="text"
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
          placeholder={form.skills.length ? tr('Add more...') : tr('Type a skill and press Enter...')}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-300"
        />
      </div>

      {/* Dynamic suggestions based on selected category */}
      {form.category ? (
        <div className="flex flex-wrap gap-2">
          {CATEGORY_EXTRAS[form.category].skills
            .filter((s) => !form.skills.includes(s))
            .map((s) => (
              <button
                key={s}
                onClick={() => addSkill(s)}
                className="px-3 py-1.5 border border-dashed border-slate-200 rounded-lg text-xs font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all"
              >
                + {s}
              </button>
            ))}
        </div>
      ) : (
        <div className="py-6 text-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-300 text-3xl mb-2 block">category</span>
          <p className="text-sm text-slate-400">{tr('Pick a category to see suggested skills')}</p>
        </div>
      )}
    </div>
  );
}
