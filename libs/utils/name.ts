/**
 * Company and profile names: no lone Korean letters (ㄱ-ㅎ, ㅏ-ㅣ outside a syllable), spaces tidied,
 * at least 2 letters or digits. The server checks the same (backend libs/names.ts) and has the last word.
 */
import { msg, tr } from '../i18n';

/** NFC first: a syllable typed as separate parts (NFD, common from macOS) becomes one character. */
export const cleanName = (name: string): string => name.normalize('NFC').replace(/\s+/g, ' ').trim();

const LONE_JAMO = /[\u1100-\u11FF\u3131-\u318E\uA960-\uA97F\uD7B0-\uD7FF\uFFA0-\uFFDC]/;

/** The message to show, or null when the name is fine. */
export function nameProblem(raw: string): string | null {
  const name = cleanName(raw);
  if (LONE_JAMO.test(name)) return tr(msg('The name has unfinished Korean letters (such as ㄱ or ㅏ). Please type full syllables.'));
  if ((name.match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 2) return tr(msg('The name must have at least 2 letters or numbers.'));
  return null;
}
