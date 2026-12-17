/**
 * "Valid until 20 Dec" must mean the quote is valid THROUGH 20 Dec, not until midnight at its start.
 * The date picker gives "YYYY-MM-DD"; we send the end of that day (local time) to the backend.
 */
export function validUntilToIso(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(value + 'T23:59:59').toISOString();
  }
  return new Date(value).toISOString();
}
