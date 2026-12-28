import { tr, dateLocale } from '../../i18n';
import { categoryLabel } from '../../utils/categories';

/* ─── Status badge helper ─── */
export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    ACTIVE: 'bg-blue-50 text-blue-700 border-blue-100',
    COMPLETED: 'bg-purple-50 text-purple-700 border-purple-100',
    CLOSED: 'bg-slate-100 text-slate-500 border-slate-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-100',
  };
  const labels: Record<string, string> = {
    DRAFT: tr('Draft'),
    OPEN: tr('Open'),
    ACTIVE: tr('Active'),
    COMPLETED: tr('Completed'),
    CLOSED: tr('Closed'),
    CANCELLED: tr('Cancelled'),
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border uppercase ${styles[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {labels[status] || status}
    </span>
  );
}

/* ─── Action button helper ─── */
export function actionLabel(status: string) {
  switch (status) {
    case 'OPEN':
      return tr('View Quotes');
    case 'ACTIVE':
      return tr('View Progress');
    case 'DRAFT':
      return tr('Publish Request');
    case 'COMPLETED':
      return tr('Review');
    default:
      return tr('View Details');
  }
}

export function actionIcon(status: string) {
  if (status === 'DRAFT') return 'send';
  if (status === 'ACTIVE') return 'trending_up';
  return '';
}

/* ─── Format date helper ─── */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ─── Category label (codes and labels live in libs/utils/categories.ts) ─── */
export function mapCategory(category?: string): string {
  return category ? tr(categoryLabel(category)) : tr('Uncategorized');
}

/** The amount shown in the edit form: the first number of "$3,000" or "$3,000 - $5,000". */
export function firstAmount(budget?: string): string {
  return (budget?.match(/\d[\d,]*/)?.[0] ?? '').replace(/,/g, '');
}
