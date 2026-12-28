import { tr } from '../../i18n';
import { useJobFormState } from './useJobFormState';

interface JobFormActionsProps {
  step: ReturnType<typeof useJobFormState>['step'];
  setStep: ReturnType<typeof useJobFormState>['setStep'];
  handleSubmit: any;
  isSubmitting: ReturnType<typeof useJobFormState>['isSubmitting'];
  router: any;
}

export function JobFormActions({ step, setStep, handleSubmit, isSubmitting, router }: JobFormActionsProps) {
  return (
    <div className="flex items-center justify-between pt-2">
      {step === 2 ? (
        <>
          <button
            onClick={() => setStep(1)}
            className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors flex items-center gap-2"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-lg">arrow_back</span>
            {tr('Back to Edit')}
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSubmit('DRAFT')}
              disabled={isSubmitting}
              className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? tr('Saving...') : tr('Save as Draft')}
            </button>
            <button
              onClick={() => handleSubmit('PUBLISHED')}
              disabled={isSubmitting}
              className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-lg">send</span>
              {isSubmitting ? tr('Publishing...') : tr('Publish Request')}
            </button>
          </div>
        </>
      ) : (
        <>
          <button
            onClick={() => router.back()}
            className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors"
          >
            {tr('Cancel')}
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSubmit('DRAFT')}
              disabled={isSubmitting}
              className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? tr('Saving...') : tr('Save as Draft')}
            </button>
            <button
              onClick={() => setStep(2)}
              disabled={isSubmitting}
              className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {tr('Preview')}
              <span translate="no" className="notranslate material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
