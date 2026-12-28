import { FormData } from './jobFormModel';
import { GRAPHQL_URL } from '@/config/urls';
import { tr, dateLocale, currency, msg } from '../../i18n';
import { categoryLabel, subCategoryLabel } from '../../utils/categories';
import { Urgency } from '../../graphql/schema.generated';
import { codeLabel } from '../../i18n/labels';

/* ═══════════════════════════════════════════════════════════
   Preview Card
   ═══════════════════════════════════════════════════════════ */
export function PreviewCard({ form, userOrganization }: { form: FormData; userOrganization?: { _id?: string; organizationName?: string; organizationImage?: string } | null }) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden min-w-0">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tr('Live Preview')}</p>
      </div>
      <div className="p-6 space-y-4 overflow-hidden">
        {/* Org badge */}
        {userOrganization && (
          <div className="flex items-center gap-2">
            {userOrganization.organizationImage ? (
              <div className="h-6 w-6 overflow-hidden rounded bg-indigo-100">
                <img
                  src={getImageUrl(userOrganization.organizationImage)}
                  alt={userOrganization.organizationName || tr('Organization')}
                  className="block h-full w-full min-h-0 object-cover object-center"
                />
              </div>
            ) : (
              <div className="w-6 h-6 rounded bg-indigo-100 flex items-center justify-center">
                <span className="text-[9px] font-bold text-indigo-700">
                  {getInitials(userOrganization.organizationName || msg('Organization'))}
                </span>
              </div>
            )}
            <span className="text-xs font-semibold text-slate-500">{userOrganization.organizationName || tr('Organization')}</span>
          </div>
        )}

        <h3 className="text-lg font-bold text-slate-900 leading-tight">
          {form.title || <span className="text-slate-300 italic">{tr('Untitled Request')}</span>}
        </h3>

        <div className="flex flex-wrap gap-2">
          {form.category && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {tr(categoryLabel(form.category))}
            </span>
          )}
          {form.subcategory && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
              {tr(subCategoryLabel(form.subcategory))}
            </span>
          )}
          <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
            form.urgency === Urgency.CRITICAL ? 'bg-red-50 text-red-700 border border-red-100'
              : form.urgency === Urgency.URGENT ? 'bg-amber-50 text-amber-700 border border-amber-100'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          }`}>
            {codeLabel('urgency', form.urgency)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg">payments</span>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Budget')}</p>
              <p className="text-sm font-bold text-slate-700">
                {form.budgetRange
                  ? `${currency()}${Number(form.budgetRange).toLocaleString()}`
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
                  : <span className="text-slate-300">{tr('Not set')}</span>}
              </p>
            </div>
          </div>
        </div>

        {form.description && (
          <p className="text-sm text-slate-600 leading-relaxed break-words whitespace-pre-wrap overflow-hidden">{form.description}</p>
        )}

        {form.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {form.skills.map((s) => (
              <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
