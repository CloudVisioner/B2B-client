// "Valid Until" rule (same as backend): in the future, at most 90 days ahead,
// and not after the request's deadline day.
import { parseDateInput, toDateTimeValue } from './dateInput';
import { tr } from '../i18n';

export const QUOTE_MAX_DAYS = 90;
const DAY = 86400000;

export function latestValidUntil(deadline?: string | null, now: Date = new Date()): Date {
  const limit = new Date(now.getTime() + QUOTE_MAX_DAYS * DAY);
  const d = deadline ? new Date(deadline) : null;
  if (!d || Number.isNaN(d.getTime())) return limit;
  const [y, m, day] = [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
  // The backend compares in UTC; never show a later local day than the deadline either.
  const end = Math.min(Date.UTC(y, m, day, 23, 59), new Date(y, m, day, 23, 59).getTime());
  return end < limit.getTime() ? new Date(end) : limit;
}

/** min / max for the datetime-local input. */
export function validUntilBounds(deadline?: string | null, now: Date = new Date()) {
  return {
    min: toDateTimeValue(new Date(now.getTime() + 60000)),
    max: toDateTimeValue(latestValidUntil(deadline, now)),
  };
}

/** An error message for the form, or '' if the value is fine (empty counts as fine: the field is just not filled). */
export function validUntilError(value: string, deadline?: string | null, now: Date = new Date()): string {
  const latest = latestValidUntil(deadline, now);
  if (latest <= now) return tr("This request's deadline has passed, so it can no longer get quotes.");
  if (!value) return '';
  const date = parseDateInput(value, true);
  if (!date) return tr('Enter a real date with a 4-digit year.');
  if (date <= now) return tr('Valid Until must be in the future.');
  if (date > latest) {
    const byDeadline = latest.getTime() < now.getTime() + QUOTE_MAX_DAYS * DAY;
    return byDeadline
      ? tr("Valid Until cannot be after the request's deadline ({date}).", { date: toDateTimeValue(latest).replace('T', ' ') })
      : tr('Valid Until cannot be more than {days} days ahead.', { days: QUOTE_MAX_DAYS });
  }
  return '';
}

/** The ISO string to send, or null if the value is not acceptable. Never throws. */
export function validUntilToIso(value: string, deadline?: string | null, now: Date = new Date()): string | null {
  const date = parseDateInput(value, true);
  return date && !validUntilError(value, deadline, now) ? date.toISOString() : null;
}
