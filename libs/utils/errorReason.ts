import { tr } from '../i18n';

/** Codes the API uses when it has no sentence of its own for a refused request. */
const VAGUE = ['SOMETHING_WENT_WRONG', 'VALIDATION_FAILED'];
/** Never shown: server internals. */
const INTERNAL = /mongo|cast to|objectid|\bat \S+:\d+|ECONN|stack|secret|token/i;

/** A short, safe "why" for a vague API error, from the server's (English) message. */
export function errorReason(code: unknown, message: unknown): string | null {
  if (!VAGUE.includes(String(code))) return null;
  const text = Array.isArray(message) ? message.join(', ') : String(message ?? '');
  // A value that does not fit the schema: name the field, not the whole GraphQL sentence.
  const field = /got invalid value[\s\S]*?at "([\w.[\]]+)"/.exec(text)?.[1] ?? /Variable "\$(\w+)"/.exec(text)?.[1];
  if (field) return tr('invalid value in "{field}"', { field });
  if (!text || /^something went wrong|^validation failed$/i.test(text) || INTERNAL.test(text)) return null;
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}
