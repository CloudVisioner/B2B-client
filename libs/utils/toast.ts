
import { tr } from '../i18n';/**
 * One simple toast for the whole app. Call showToast() / toastError() from anywhere (also outside components).
 * <ToastHost /> in _app.tsx shows it. Only one toast is visible at a time.
 */
export type ToastKind = 'error' | 'success' | 'info';
export interface ToastItem {
  id: number;
  text: string;
  kind: ToastKind;
}

type Listener = (toast: ToastItem | null) => void;
let listener: Listener | null = null;
let nextId = 1;

export function subscribeToast(fn: Listener): () => void {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

export function showToast(text: string, kind: ToastKind = 'info'): void {
  listener?.({ id: nextId++, text, kind });
}

/**
 * Business messages written for people ("This quote has expired", "You have already submitted a quote...") are shown.
 * Anything that looks technical (validation details, ids, stack traces, long text) is replaced by the fallback.
 */
const TECHNICAL = /should not exist|should not be empty|must be (a|an|one)|property |cast to|objectid|validation|graphql|mongo|undefined|null|exception|unexpected|internal server|network|failed to fetch|apollo|\bat \w+\./i;

export function friendlyMessage(error: any, fallback: string): string {
  const raw: string | undefined = error?.graphQLErrors?.[0]?.message;
  const code = error?.graphQLErrors?.[0]?.extensions?.errorCode;
  if (!raw || code === 'TOKEN_INVALID') return fallback;
  // set by apollo/client.ts when the server's answer has no sentence of its own
  const reason: string | undefined = error?.graphQLErrors?.[0]?.reason;
  if (reason) return `${fallback} (${reason})`;
  if (code === 'NO_DATA_FOUND') return tr('We could not find that. It may have been removed.');
  if (code === 'QUOTE_EXPIRED') return tr('This quote has expired.');
  if (raw.length > 160 || TECHNICAL.test(raw)) return fallback;
  return raw;
}

export function toastError(error: any, fallback: string): void {
  // Details stay in the console for the developer, never on screen.
  console.warn(error);
  if (error?.graphQLErrors?.[0]?.extensions?.errorCode === 'DEMO_ENDED') return; // DemoEnded covers the page
  showToast(friendlyMessage(error, fallback), 'error');
}
