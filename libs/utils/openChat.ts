export const OPEN_CHAT_EVENT = 'smeconnect-open-chat';

/** Opens the message panel: one conversation (by quote), or the list of conversations. */
export function openChat(quoteId?: string): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { quoteId } }));
}
