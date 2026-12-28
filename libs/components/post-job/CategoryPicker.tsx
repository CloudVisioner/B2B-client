import { tr } from '../../i18n';
import { CATEGORIES } from '../../utils/categories';
import { CATEGORY_EXTRAS } from './jobFormModel';
import { useJobFormState } from './useJobFormState';

interface CategoryPickerProps {
  hl: any;
  form: ReturnType<typeof useJobFormState>['form'];
  clearHighlight: any;
  setForm: ReturnType<typeof useJobFormState>['setForm'];
}

export function CategoryPicker({ hl, form, clearHighlight, setForm }: CategoryPickerProps) {
  return (
    <div className={hl('category')}>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
        {tr('Category')}{' '}<span className="text-red-400">*</span>
      </label>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CATEGORIES.map(({ value: cat, label }) => {
          const data = CATEGORY_EXTRAS[cat];
          const isSelected = form.category === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                clearHighlight('category');
                clearHighlight('subcategory');
                setForm((prev) => ({
                  ...prev,
                  category: cat,
                  subcategory: '',
                  skills: [],
                }));
              }}
              className={`flex flex-col items-center gap-2 p-5 border rounded-xl text-center transition-all ${
                                    isSelected
                                      ? 'border-transparent bg-indigo-50 ring-1 ring-indigo-200'
                                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                                  }`}
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                    isSelected ? 'bg-indigo-100' : 'bg-slate-100'
                                  }`}>
                <span translate="no" className={`notranslate material-symbols-outlined text-xl ${
                                      isSelected ? 'text-indigo-700' : 'text-slate-400'
                                    }`}>{data.icon}</span>
              </div>
              <span className={`text-sm font-bold leading-tight ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>
                {tr(label)}
              </span>
              {isSelected && (
                <span translate="no" className="notranslate material-symbols-outlined text-base text-indigo-700" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
