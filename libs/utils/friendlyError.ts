/**
 * Turns an Apollo/GraphQL error into a short, safe message for visitors.
 * Never shows raw GraphQL text, stack traces or server details. Details go to the console only.
 */
const NOT_FOUND = /not found|no data|does not exist|provided id|invalid id|objectid|cast to/i;

export type FriendlyKind = 'not-found' | 'network' | 'other';

export function errorKind(error: any): FriendlyKind {
  if (!error) return 'other';
  if (error.networkError && !error.graphQLErrors?.length) return 'network';
  const text = [error.message, ...(error.graphQLErrors || []).map((e: any) => e?.message)].join(' ');
  return NOT_FOUND.test(text) ? 'not-found' : 'other';
}

export function friendlyError(error: any, what: string = 'this page'): string {
  switch (errorKind(error)) {
    case 'not-found':
      return 'We could not find what you were looking for.';
    case 'network':
      return 'We could not reach the server. Please check your connection and try again.';
    default:
      return 'Something went wrong while loading ' + what + '. Please try again.';
  }
}
