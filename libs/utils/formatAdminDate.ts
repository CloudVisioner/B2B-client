import { dateLocale } from '@/libs/i18n';

/** Short date in the current language, as shown in the admin tables. */
export function formatAdminDate(dateString: string) {
  return new Date(dateString).toLocaleDateString(dateLocale(), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
