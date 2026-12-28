import { AiAssistBox, AiProviders } from './AiAssistBox';
import { tr, currency, msg } from '../../i18n';
import { TitleAndCategory } from './TitleAndCategory';
import NumericInput from '../common/NumericInput';
import { deadlineBounds } from '../../utils/deadline';
import { SkillsPicker } from './SkillsPicker';
import { useAiAssistantState } from './useAiAssistantState';
import { useJobPostingEffects } from './useJobPostingEffects';
import { useBuyerOrganizationLookup } from './useBuyerOrganizationLookup';
import { useJobFormState } from './useJobFormState';

interface JobDetailsStepProps {
  router: any;
  aiText: ReturnType<typeof useAiAssistantState>['aiText'];
  setAiText: ReturnType<typeof useAiAssistantState>['setAiText'];
  handleAiFill: () => Promise<void>;
  handleAiClear: () => void;
  handleAiUndo: () => void;
  aiLoading: ReturnType<typeof useJobPostingEffects>['aiLoading'];
  aiError: ReturnType<typeof useAiAssistantState>['aiError'];
  aiResult: ReturnType<typeof useAiAssistantState>['aiResult'];
  aiFilled: ReturnType<typeof useAiAssistantState>['aiFilled'];
  userOrganization: ReturnType<typeof useBuyerOrganizationLookup>['userOrganization'];
  getImageUrl: ReturnType<typeof useBuyerOrganizationLookup>['getImageUrl'];
  orgLoading: ReturnType<typeof useBuyerOrganizationLookup>['orgLoading'];
  hl: any;
  form: ReturnType<typeof useJobFormState>['form'];
  update: any;
  clearHighlight: any;
  setForm: ReturnType<typeof useJobFormState>['setForm'];
  removeSkill: (skill: string) => void;
  skillInput: ReturnType<typeof useJobFormState>['skillInput'];
  setSkillInput: ReturnType<typeof useJobFormState>['setSkillInput'];
  addSkill: (skill: string) => void;
}

export function JobDetailsStep({ router, aiText, setAiText, handleAiFill, handleAiClear, handleAiUndo, aiLoading, aiError, aiResult, aiFilled, userOrganization, getImageUrl, orgLoading, hl, form, update, clearHighlight, setForm, removeSkill, skillInput, setSkillInput, addSkill }: JobDetailsStepProps) {
  return (
    <>
      {/* AI assistant */}
      <AiAssistBox
        focus={!!router.query.ai}
        text={aiText}
        onTextChange={setAiText}
        onSubmit={handleAiFill}
        onClear={handleAiClear}
        onUndo={handleAiUndo}
        loading={aiLoading}
        error={aiError}
        result={aiResult}
        filledCount={aiFilled.size}
      />

      {/* Organization */}
      {userOrganization ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
            <span translate="no" className="notranslate material-symbols-outlined text-[var(--primary)]">business</span>
            {tr('Organization')}
          </h3>
          <p className="text-sm text-slate-500 mb-6">{tr('Posting as your organization')}</p>

          <div className="flex items-center gap-3 p-4 border border-[var(--primary)] bg-indigo-50/50 rounded-lg">
            {userOrganization.organizationImage ? (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden">
                <img 
                  src={getImageUrl(userOrganization.organizationImage)} 
                  alt={userOrganization.organizationName || tr('Organization')} 
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
                {(() => {
                  const name = userOrganization.organizationName || msg('Organization');
                  return name
                    .split(' ')
                    .map((word: string) => word[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);
                })()}
              </div>
            )}
            <span className="text-sm font-bold text-slate-900 flex-1">
              {userOrganization.organizationName || tr('Organization')}
            </span>
            <span translate="no" className="notranslate material-symbols-outlined text-[var(--primary)] text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
        </div>
      ) : orgLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <p className="text-sm text-slate-500">{tr('Loading organization...')}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <p className="text-sm text-slate-500 mb-4">{tr('Please create an organization first.')}</p>
          <button
            onClick={() => router.push('/organizations')}
            className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors"
          >
            {tr('Create Organization')}
          </button>
        </div>
      )}

      {/* Title & Category */}
      <TitleAndCategory hl={hl} form={form} update={update} clearHighlight={clearHighlight} setForm={setForm} />

      {/* Budget & Timeline */}
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
          <span translate="no" className="notranslate material-symbols-outlined text-[var(--primary)]">payments</span>
          {tr('Budget & Timeline')}
        </h3>
        <p className="text-sm text-slate-500 mb-6">{tr('Set your expected budget range and project deadline')}</p>

        <div className="grid grid-cols-2 gap-6">
          <div className={hl('budgetRange')}>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              {tr('Budget Range')}{' '}<span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                {currency()}
              </span>
              <NumericInput
                value={form.budgetRange}
                onValueChange={(v) => update('budgetRange', v)}
                placeholder="3500"
                className="w-full border border-slate-200 rounded-lg pl-14 pr-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-300"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">{tr('Enter numeric budget amount (e.g., 3500). $ will be added automatically.')}</p>
          </div>
          <div className={hl('deadline')}>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              {tr('Deadline')}{' '}<span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              min={deadlineBounds().min}
              max={deadlineBounds().max}
              value={form.deadline}
              onChange={(e) => update('deadline', e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50"
            />
          </div>
        </div>
      </div>

      {/* Skills / Tags — dynamic based on category */}
      <SkillsPicker
        aiFilled={aiFilled}
        form={form}
        removeSkill={removeSkill}
        skillInput={skillInput}
        setSkillInput={setSkillInput}
        addSkill={addSkill}
      />
      {/* 3 matching providers (AI suggests, the buyer decides) */}
      <AiProviders result={aiResult} loading={aiLoading} />
    </>
  );
}
