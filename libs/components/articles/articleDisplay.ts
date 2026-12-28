import { getImageUrl } from '@/config/urls';
import { dateLocale, getLocale, msg, tr } from '../../i18n';
import { ARTICLES_KO, FAQS_KO } from '../../i18n/content-ko';
import { ARTICLE_ALTS } from '../../content/photos';

export const ARTICLE_CATEGORIES = [msg('Hiring'), msg('Pricing'), msg('Working with providers'), msg('Using AI')] as const;
// Same width and side padding as the navbar
export const PAGE_CONTAINER = 'mx-auto w-full max-w-[min(1400px,calc(100%-2rem))] px-6 lg:px-12';

export interface ArticleItem {
  _id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  body?: string;
  thumbnail?: string;
  articleCoverImage?: string;
  tags?: string[];
  publishedAt?: string;
  createdAt?: string;
}

/** The first tag that is one of our four categories (or the first tag). */
export function articleCategory(a: ArticleItem): string {
  const tags = a.tags || [];
  return tags.find((t) => (ARTICLE_CATEGORIES as readonly string[]).includes(t)) || tags[0] || msg('Guide');
}

// The starter articles were saved with these pictures. Their new photos are swapped in here, so no article
// record has to change, and a cover an admin uploaded stays as it is.
const STARTER_PHOTOS: Record<string, string> = {
  '/images/request.webp': 'request',
  '/images/business.webp': 'quotes',
  '/images/design.webp': 'website',
  '/images/helpme.webp': 'questions',
  '/images/tech.webp': 'assistant',
  '/images/markeingg.webp': 'remote',
};

const coverPath = (a: ArticleItem) => a.articleCoverImage || a.thumbnail || '';
const starterPhoto = (path: string) => STARTER_PHOTOS[path] || path.match(/^\/images\/articles\/([a-z]+)\.webp$/)?.[1];

/** Our own photos start with /images/ and are served by the frontend; uploads come from the API. */
export function articleCover(a: ArticleItem, size: 'card' | 'full' = 'full'): string {
  const path = coverPath(a);
  if (!path) return '';
  const photo = starterPhoto(path);
  if (photo) return `/images/articles/${photo}${size === 'card' ? '-640' : ''}.webp`;
  return path.startsWith('/images/') ? path : getImageUrl(path);
}

/** A description of our own cover photo; an uploaded cover has none. */
export function articleCoverAlt(a: ArticleItem): string {
  const alt = ARTICLE_ALTS[starterPhoto(coverPath(a)) || ''];
  return alt ? tr(alt) : '';
}

export function readMinutes(body?: string): number {
  const words = (body || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatArticleDate(value?: string): string {
  if (!value) return '';
  return new Date(value).toLocaleDateString(dateLocale(), { year: 'numeric', month: 'long', day: 'numeric' });
}

export function sortNewest(list: ArticleItem[]): ArticleItem[] {
  const ms = (a: ArticleItem) => Date.parse(a.publishedAt || a.createdAt || '') || 0;
  return [...list].sort((a, b) => ms(b) - ms(a));
}

/** Adds an id to every h2 (for the table of contents) and returns the list of headings. */
export function withHeadingIds(html: string): { html: string; headings: { id: string; text: string }[] } {
  const headings: { id: string; text: string }[] = [];
  const out = html.replace(/<h2>(.*?)<\/h2>/g, (_m, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const id = `s${headings.length + 1}-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, headings };
}

/** A seeded article in the reader's language. Anything an admin wrote later is shown as written. */
export function localArticle<T extends { title: string; shortDescription?: string; body?: string }>(a: T): T {
  const ko = getLocale() === 'ko' ? ARTICLES_KO[a.title] : undefined;
  return ko ? { ...a, ...ko, body: a.body === undefined ? undefined : ko.body.trim() } : a;
}

export function localFaq<T extends { question: string; answer: string }>(f: T): T {
  const ko = getLocale() === 'ko' ? FAQS_KO[f.question] : undefined;
  return ko ? { ...f, ...ko } : f;
}

export const authorName = () => tr('SME Connect team');
