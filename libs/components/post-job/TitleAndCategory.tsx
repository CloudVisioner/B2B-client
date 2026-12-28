import { tr } from '../../i18n';
import { CategoryPicker } from './CategoryPicker';
import { subOptions } from '../../utils/categories';
import { Urgency } from '../../graphql/schema.generated';
import { codeLabel } from '../../i18n/labels';
import { useJobFormState } from './useJobFormState';

type TitleAndCategoryProps =
  Pick<ReturnType<typeof useJobFormState>, 'form' | 'setForm'>
  & Record<'hl' | 'update' | 'clearHighlight', any>;

function CategoryPills({ update, form }: Pick<TitleAndCategoryProps, 'update' | 'form'>) {
  return (
    Object.values(Urgency).map((u) => (
      <button
        key={u}
        onClick={() => update('urgency', u)}
        className={`flex-1 py-3 rounded-lg text-sm font-bold capitalize transition-all border ${
                          form.urgency === u
                            ? u === Urgency.CRITICAL ? 'bg-red-50 text-red-700 border-red-200'
                              : u === Urgency.URGENT ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                        }`}
      >
        {codeLabel('urgency', u)}
      </button>
    ))
  );
}

function SubcategoryPills({ form, hl, update }: Pick<TitleAndCategoryProps, 'form' | 'hl' | 'update'>) {
  return (
    form.category && (
      <div className={hl('subcategory')}>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          {tr('Subcategory')}{' '}<span className="text-red-400">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {subOptions(form.category).map(({ value: sub, label }) => {
            const isActive = form.subcategory === sub;
            return (
              <button
                key={sub}
                onClick={() => update('subcategory', isActive ? '' : sub)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                                  isActive
                                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                                }`}
              >
                {tr(label)}
              </button>
            );
          })}
        </div>
      </div>
    )
  );
}

export function TitleAndCategory({ hl, form, update, clearHighlight, setForm }: TitleAndCategoryProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8">
      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-[var(--primary)]">edit_note</span>
        {tr('Request Details')}
      </h3>
      <p className="text-sm text-slate-500 mb-6">{tr('Describe what you need from service providers')}</p>

      <div className="space-y-6">
        <div className={hl('title')}>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            {tr('Request Title')}{' '}<span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder={tr('e.g. Web Design & Brand Identity Refresh')}
            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-300"
          />
        </div>

        {/* Category Selection */}
        <CategoryPicker hl={hl} form={form} clearHighlight={clearHighlight} setForm={setForm} />

        {/* Subcategory Pills */}
        <SubcategoryPills form={form} hl={hl} update={update} />

        {/* Urgency */}
        <div className={hl('urgency')}>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            {tr('Urgency')}
          </label>
          <div className="flex gap-2">
            <CategoryPills update={update} form={form} />
          </div>
        </div>

        <div className={hl('description')}>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            {tr('Description')}{' '}<span className="text-red-400">*</span>
          </label>
          <textarea
            rows={12}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder={tr('Describe the scope of work, deliverables, and any special requirements...')}
            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 resize-y placeholder:text-slate-300"
          />
          <p className="text-xs text-slate-400 mt-1.5 text-right">{form.description.length} / 2000</p>
        </div>
      </div>
    </div>
  );
}
