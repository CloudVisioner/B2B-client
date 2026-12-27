import { tr, msg } from '../i18n';
/**
 * Turns an Apollo/GraphQL error into a short, safe message for visitors.
 * Never shows raw GraphQL text, stack traces or server details. Details go to the console only.
 */
const NOT_FOUND = /(^|_)NOT_FOUND$|^NO_DATA_FOUND$|^BAD_ID|^ORG_DOES_NOT_EXIST$/; // error codes

export type FriendlyKind = 'not-found' | 'network' | 'other';

export function errorKind(error: any): FriendlyKind {
  if (!error) return 'other';
  if (error.networkError && !error.graphQLErrors?.length) return 'network';
  const codes: string[] = (error.graphQLErrors || []).map((e: any) => e?.extensions?.errorCode || '');
  return codes.some((code) => NOT_FOUND.test(code)) ? 'not-found' : 'other';
}

export function friendlyError(error: any, what: string = msg('this page')): string {
  switch (errorKind(error)) {
    case 'not-found':
      return tr('We could not find what you were looking for.');
    case 'network':
      return tr('We could not reach the server. Please check your connection and try again.');
    default:
      return tr('Something went wrong while loading {what}. Please try again.', { what: tr(what) });
  }
}
