// The admin "created between" filters: 4-digit year, from 2000 up to today. A bad value is not sent.
import { parseDateInput, toDateValue } from './dateInput';
import { tr } from '../i18n';

export const filterDateBounds = (now: Date = new Date()) => ({ min: '2000-01-01', max: toDateValue(now) });

export function filterDateError(value: string, now: Date = new Date()): string {
  if (!value) return '';
  if (!parseDateInput(value)) return tr('Enter a real date with a 4-digit year.');
  const { min, max } = filterDateBounds(now);
  if (value < min) return tr('Date cannot be before 2000.');
  return value > max ? tr('Date cannot be in the future.') : '';
}

export function filterDateToIso(value: string, endOfDay = false): string | undefined {
  return filterDateError(value) ? undefined : parseDateInput(value, endOfDay)?.toISOString();
}
