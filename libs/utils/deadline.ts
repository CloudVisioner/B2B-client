// Deadline rule (same as backend): today or later, at most 2 years ahead.
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function deadlineBounds(now: Date = new Date()) {
  const max = new Date(now);
  max.setFullYear(max.getFullYear() + 2);
  return { min: iso(now), max: iso(max) };
}

/** Returns an error message, or '' if the date (YYYY-MM-DD) is fine. */
export function deadlineError(value: string, now: Date = new Date()): string {
  if (!value) return 'Please select a deadline.';
  const { min, max } = deadlineBounds(now);
  if (value < min) return 'Deadline cannot be in the past.';
  if (value > max) return 'Deadline cannot be more than 2 years ahead.';
  return '';
}
