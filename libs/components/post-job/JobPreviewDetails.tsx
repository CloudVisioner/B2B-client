import { tr, dateLocale, currency } from '../../i18n';
import { Urgency } from '../../graphql/schema.generated';
import { codeLabel } from '../../i18n/labels';
import { categoryLabel, subCategoryLabel } from '../../utils/categories';
import { useJobFormState } from './useJobFormState';
import { useBuyerOrganizationLookup } from './useBuyerOrganizationLookup';

type JobPreviewDetailsProps =
  Pick<ReturnType<typeof useJobFormState>, 'setStep' | 'form'>
  & { userOrganization: ReturnType<typeof useBuyerOrganizationLookup>['userOrganization'] };

function JobPreviewDetailsReviewYourRequest({ setStep }: Pick<JobPreviewDetailsProps, 'setStep'>) {
  return (
    <div className="px-8 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
      <div>
        <h3 className="text-base font-bold text-slate-900">{tr('Review Your Request')}</h3>
        <p className="text-sm text-slate-500 mt-0.5">{tr('Make sure everything looks correct before publishing')}</p>
      </div>
      <button
        onClick={() => setStep(1)}
        className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors flex items-center gap-1"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-sm">edit</span>
        {tr('Edit')}
      </button>
    </div>
  );
}

function JobPreviewDetailsMetaGrid({ form }: Pick<JobPreviewDetailsProps, 'form'>) {
  return (
    <div className="grid grid-cols-4 gap-6 p-5 bg-slate-50 rounded-xl">
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg">payments</span>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Budget')}</p>
          <p className="text-sm font-bold text-slate-700">
            {form.budgetRange
              ? `${currency()}${Number(form.budgetRange).toLocaleString('en-US')}`
              : <span className="text-slate-300">{tr('Not set')}</span>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg">calendar_month</span>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Deadline')}</p>
          <p className="text-sm font-bold text-slate-700">
            {form.deadline
              ? new Date(form.deadline).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' })
              : '—'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg">sell</span>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Category')}</p>
          <p className="text-sm font-bold text-slate-700">{form.category ? tr(categoryLabel(form.category)) : '—'}</p>
          {form.subcategory && (
            <p className="text-xs text-slate-500 mt-0.5">{tr(subCategoryLabel(form.subcategory))}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg">speed</span>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Urgency')}</p>
          <p className="text-sm font-bold text-slate-700">{codeLabel('urgency', form.urgency)}</p>
        </div>
      </div>
    </div>
  );
}

export function JobPreviewDetails({ setStep, userOrganization, form }: JobPreviewDetailsProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <JobPreviewDetailsReviewYourRequest setStep={setStep} />

      <div className="p-8 space-y-8">
        {/* Title section */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {userOrganization && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded text-xs font-semibold text-slate-600">
                  {userOrganization.organizationName || tr('Organization')}
                </span>
              )}
              <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                                form.urgency === Urgency.CRITICAL ? 'bg-red-50 text-red-700 border border-red-100'
                                  : form.urgency === Urgency.URGENT ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              }`}>
                {codeLabel('urgency', form.urgency)}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{form.title || tr('Untitled Request')}</h2>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase">
            {tr('Draft')}
          </span>
        </div>

        {/* Meta grid */}
        <JobPreviewDetailsMetaGrid form={form} />

        {/* Description */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Description')}</h4>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words overflow-hidden">
            {form.description || <span className="text-slate-300 italic">{tr('No description provided')}</span>}
          </p>
        </div>

        {/* Skills */}
        {form.skills.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Required Skills')}</h4>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((s) => (
                <span key={s} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
