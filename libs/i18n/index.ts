// Korean / English. The English sentence is the key: tr('Save') shows "Save" in English and ko.json['Save'] in Korean.
// Variables are written {name}: tr('{count} quotes', { count }).
// Only fixed text of the app goes through tr(). Text written by users is shown as it is.
import ko from './ko.json';

export type Locale = 'en' | 'ko';
export const LOCALE_COOKIE = 'NEXT_LOCALE';

const DICTIONARY = ko as Record<string, string>;
let current: Locale = 'en';

/** Set once by _app from the URL, before anything renders. */
export function setLocale(locale: string | undefined) {
  current = locale === 'ko' ? 'ko' : 'en';
}
export const getLocale = (): Locale => current;

export function tr(key: string | null | undefined, vars?: Record<string, unknown>): string {
  if (typeof key !== 'string') return '';
  const english = key.replace(/^[a-z]+\|/, ''); // "order|Active" reads "Active"
  const text = current === 'ko' ? DICTIONARY[key] || english : english;
  return vars ? text.replace(/\{(\w+)\}/g, (all, name) => (name in vars ? (typeof vars[name] === 'boolean' || vars[name] == null ? '' : String(vars[name])) : all)) : text;
}

/** Marks a text that is translated later with tr(), for example in a list outside the component. */
export const msg = (text: string) => text;

/** A count with its noun: plural(n, msg('{n} quote'), msg('{n} quotes')). Korean uses one wording for both. */
export const plural = (n: number, one: string, other: string, vars?: Record<string, unknown>) => tr(n === 1 ? one : other, { n, ...vars });

/** For toLocaleDateString / toLocaleString. */
export const dateLocale = () => (current === 'ko' ? 'ko-KR' : 'en-US');

/** Money is always US dollars; Korean readers see "US$". */
export const currency = () => (current === 'ko' ? 'US$' : '$');

/** For full page loads (window.location): the address in the current language. */
export const localePath = (path: string) => (current === 'ko' ? `/ko${path === '/' ? '' : path}` : path);
export const stripLocale = (pathname: string) => pathname.replace(/^\/ko(?=\/|$)/, '') || '/';
