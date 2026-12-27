import { useEffect } from 'react';

/** What the visitor has open right now, so "switch side" in the demo can open the same thing for the other account. */
export interface DemoFocus {
  requestId?: string;
  requestStatus?: string;
  chatQuoteId?: string;
}

let page: DemoFocus = {};
let chat: string | undefined;

export const demoFocus = (): DemoFocus => ({ ...page, chatQuoteId: chat });
export const setChatFocus = (quoteId: string | undefined) => void (chat = quoteId);

export function useDemoFocus(request: { _id?: string; reqStatus?: string } | null | undefined) {
  const id = request?._id;
  const status = request?.reqStatus;
  useEffect(() => {
    page = id ? { requestId: id, requestStatus: status } : {};
    return () => void (page = {});
  }, [id, status]);
}

/** Where to land on the other side. */
export function otherSideUrl(role: string, pathname: string, focus: DemoFocus): string {
  const home = role === 'BUYER' ? '/provider/dashboard' : '/dashboard';
  if (focus.chatQuoteId) return `${home}?chat=${focus.chatQuoteId}`;
  if (focus.requestId) {
    if (role === 'PROVIDER') return `/service-requests?requestId=${focus.requestId}`;
    // only open requests are on Find Jobs; a request that already has an order is on Orders
    return focus.requestStatus === 'OPEN' ? `/provider/jobs?requestId=${focus.requestId}` : focus.requestStatus === 'DRAFT' ? home : '/orders';
  }
  return pathname === '/orders' ? '/orders' : home;
}
