// Deadline rule (same as backend): today or later, at most 2 years ahead.
import { parseDateInput, toDateValue } from './dateInput';
import { tr } from '../i18n';

export function deadlineBounds(now: Date = new Date()) {
  const max = new Date(now);
  max.setFullYear(max.getFullYear() + 2);
  return { min: toDateValue(now), max: toDateValue(max) };
}

/** Returns an error message, or '' if the date (YYYY-MM-DD) is fine. */
export function deadlineError(value: string, now: Date = new Date()): string {
  if (!value) return tr('Please select a deadline.');
  if (!parseDateInput(value)) return tr('Enter a real date with a 4-digit year.');
  const { min, max } = deadlineBounds(now);
  if (value < min) return tr('Deadline cannot be in the past.');
  if (value > max) return tr('Deadline cannot be more than 2 years ahead.');
  return '';
}
