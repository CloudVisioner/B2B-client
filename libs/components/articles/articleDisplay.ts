import { getImageUrl } from '@/config/urls';

export const ARTICLE_CATEGORIES = ['Hiring', 'Pricing', 'Working with providers', 'Using AI'] as const;
// Same width and side padding as the navbar
export const PAGE_CONTAINER = 'mx-auto w-full max-w-[min(1400px,calc(100%-2rem))] px-6 lg:px-12';
export const ARTICLE_AUTHOR = 'SMEConnect team';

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
  return tags.find((t) => (ARTICLE_CATEGORIES as readonly string[]).includes(t)) || tags[0] || 'Guide';
}

/** Our own photos start with /images/ and are served by the frontend; uploads come from the API. */
export function articleCover(a: ArticleItem): string {
  const path = a.articleCoverImage || a.thumbnail || '';
  if (!path) return '';
  return path.startsWith('/images/') ? path : getImageUrl(path);
}

export function readMinutes(body?: string): number {
  const words = (body || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatArticleDate(value?: string): string {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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
