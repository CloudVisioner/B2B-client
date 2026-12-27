import { makeVar } from '@apollo/client';

/** Set when the server says the demo sandbox is over. Kept in sessionStorage so a page reload still shows the message. */
const KEY = 'demoEnded';
export const demoEndedVar = makeVar(false);

export const wasDemoEnded = (): boolean => sessionStorage.getItem(KEY) === '1';

export function markDemoEnded(): void {
  sessionStorage.setItem(KEY, '1');
  demoEndedVar(true);
}

export function clearDemoEnded(): void {
  sessionStorage.removeItem(KEY);
  demoEndedVar(false);
}
