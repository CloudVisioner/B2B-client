// A date input lets people type years like 22222, and new Date(...).toISOString() then throws.
// Every date input value goes through parseDateInput first.
const FORMAT = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::\d{2})?)?$/;

/** 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm' in local time. Returns null for anything else (never throws). */
export function parseDateInput(value: string, endOfDay = false): Date | null {
  const m = FORMAT.exec(value || '');
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const hasTime = m[4] !== undefined;
  const hours = hasTime ? Number(m[4]) : endOfDay ? 23 : 0;
  const minutes = hasTime ? Number(m[5]) : endOfDay ? 59 : 0;
  const date = new Date(year, month - 1, day, hours, minutes, !hasTime && endOfDay ? 59 : 0);
  // Rejects 2027-02-31 and 25:00, which Date would silently move to another day.
  const same = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return same && date.getHours() === hours && date.getMinutes() === minutes ? date : null;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const toDateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDateTimeValue = (d: Date) => `${toDateValue(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
