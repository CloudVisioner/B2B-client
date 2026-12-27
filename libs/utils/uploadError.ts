
import { tr } from '../i18n';/**
 * Reads the real reason from a failed upload response (for example "Image is larger than 5 MB!").
 * Falls back to a simple message with the HTTP status when the body has no reason.
 */
export async function getUploadErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.clone().json();
    const reason = body?.errors?.[0]?.message || body?.message;
    if (typeof reason === 'string' && reason.trim()) return reason;
    if (Array.isArray(reason) && reason.length) return reason.join(', ');
  } catch {
    // body was not JSON; use the fallback below
  }
  return tr('Upload failed (HTTP {status}). Please try again.', { status: response.status });
}
