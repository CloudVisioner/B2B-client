import { MARKET_ALTS } from '../../content/photos';
import type { CategoryId, Provider } from '../../types/index';
import { tr, currency, msg } from '../../i18n';

/** Display helpers for the marketplace provider cards (labels, price, rating, flag, cover photo). */

// ---------- Countries: All, South Korea, United States, then the rest A to Z ----------
export const COUNTRIES = [
  { name: msg('All Countries') },
  { name: msg('South Korea') },
  { name: msg('United States') },
  { name: msg('China') },
  { name: msg('France') },
  { name: msg('Germany') },
  { name: msg('India') },
  { name: msg('Japan') },
  { name: msg('United Kingdom') },
];

/** Cities we can name in Korean. Any other city is shown as the company wrote it. */
export const CITY_NAMES = [msg('Seoul'), msg('Busan'), msg('Incheon'), msg('Daegu'), msg('Daejeon'), msg('Gwangju'), msg('Seongnam'), msg('Suwon'), msg('Tokyo'), msg('San Francisco')];

/** "City, Country" in the reader's language. */
export const placeName = (city?: string | null, country?: string | null): string =>
  [city, country].filter(Boolean).map((part) => tr(part as string)).join(', ');

// ---------- Readable labels (never raw slugs like ILLUSTRATIVE-PRINT) ----------
const SUBCATEGORY_NAMES: Record<string, string> = {
  'web-app-development': msg('Web & App Development'),
  'data-ai': msg('Data & AI'),
  'software-testing-qa': msg('Software Testing & QA'),
  'infrastructure-cloud': msg('Infrastructure & Cloud'),
  'admin-virtual-support': msg('Admin & Virtual Support'),
  'financial-legal': msg('Financial & Legal'),
  'strategy-consulting': msg('Strategy & Consulting'),
  'hr-operations': 'HR & Operations',
  'digital-marketing': msg('Digital Marketing'),
  'social-media-management': msg('Social Media Management'),
  'content-copywriting': msg('Content & Copywriting'),
  'sales-lead-gen': msg('Sales & Lead Gen'),
  'visual-identity-branding': msg('Visual Identity & Branding'),
  'uiux-web-design': 'UI/UX & Web Design',
  'motion-video': msg('Motion & Video'),
  'illustrative-print': msg('Illustrative & Print'),
};
/** Backend enum value -> the kebab id above. */
const BACKEND_TO_ID: Record<string, string> = {
  WEB_APP_DEVELOPMENT: 'web-app-development',
  DATA_AND_AI: 'data-ai',
  SOFTWARE_TESTING_AND_QA: 'software-testing-qa',
  INFRASTRUCTURE_AND_CLOUD: 'infrastructure-cloud',
  ADMIN_AND_VIRTUAL_SUPPORT: 'admin-virtual-support',
  FINANCIAL_AND_LEGAL: 'financial-legal',
  STRATEGY_AND_CONSULTING: 'strategy-consulting',
  HR_AND_OPERATIONS: 'hr-operations',
  DIGITAL_MARKETING: 'digital-marketing',
  SOCIAL_MEDIA_MANAGEMENT: 'social-media-management',
  CONTENT_AND_COPYWRITING: 'content-copywriting',
  SALES_AND_LEAD_GEN: 'sales-lead-gen',
  VISUAL_IDENTITY_AND_BRANDING: 'visual-identity-branding',
  UI_UX_AND_WEB_DESIGN: 'uiux-web-design',
  MOTION_AND_VIDEO: 'motion-video',
  ILLUSTRATION_AND_PRINT: 'illustrative-print',
};

export function subCategoryLabel(raw: string | string[] | null | undefined): string {
  const value = Array.isArray(raw) ? raw.find(Boolean) : raw;
  if (!value) return tr('Provider');
  const text = String(value).trim();
  const lower = text.toLowerCase();
  const id = SUBCATEGORY_NAMES[lower] ? lower : BACKEND_TO_ID[text.toUpperCase().replace(/[\s-]+/g, '_')];
  if (id) return tr(SUBCATEGORY_NAMES[id]);
  // Unknown slug: turn "SOME_NEW-THING" into "Some New Thing" instead of showing it raw.
  return lower
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// ---------- Rating and price ----------
export const hasRating = (p: Provider): boolean => Number(p.rating) > 0;
export const ratingLabel = (p: Provider): string => (hasRating(p) ? Number(p.rating).toFixed(1) : tr('New'));

/** Hourly price as a number, or null when the provider has no price yet. */
export function hourlyRate(p: Provider): number | null {
  const n = Number(p.startingRate);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** What the card shows for the price: "From $80 /hr", a budget range, or "Price on request" (never "$0"). */
export function priceDisplay(p: Provider): { label: string; value: string; unit: string } {
  const hourly = hourlyRate(p);
  const raw = p.budgetRange;
  if (hourly == null && raw != null && String(raw).trim() !== '') {
    const text = String(raw).trim();
    const nums = (text.match(/[0-9][0-9,.]*/g) || []).map((n) => parseFloat(n.replace(/,/g, ''))).filter((n) => n > 0);
    if (nums.length > 0) {
      return { label: tr('Budget'), value: currency() + nums.map((n) => n.toLocaleString('en-US')).join(' – ' + currency()), unit: '' };
    }
  }
  if (hourly != null) return { label: tr('From'), value: currency() + hourly.toLocaleString('en-US'), unit: tr('/hr') };
  return { label: '', value: tr('Price on request'), unit: '' };
}

// ---------- Cover photo: our category photos, a different crop per provider, always the same for one provider ----------
type Photo = { src: string; x: [number, number]; y: [number, number] };
// Safe crop areas (in %) so the subject is always visible. Portrait photos only vary in y, landscape ones in x.
const PHOTOS: Record<string, Photo> = {
  tech: { src: '/images/tech.webp', x: [30, 70], y: [40, 70] },
  business: { src: '/images/business.webp', x: [20, 80], y: [10, 85] },
  marketing: { src: '/images/markeingg.webp', x: [10, 90], y: [20, 80] },
  design: { src: '/images/design.webp', x: [10, 90], y: [10, 90] },
};
// Each category has a small set of photos (its own first); the provider id picks one, so every card differs
// but stays the same on every visit.
const COVER_SET: Record<CategoryId, Photo[]> = {
  'it-software': [PHOTOS.tech, PHOTOS.business, PHOTOS.design],
  business: [PHOTOS.business, PHOTOS.design, PHOTOS.tech],
  'marketing-sales': [PHOTOS.marketing, PHOTOS.design, PHOTOS.business],
  'design-creative': [PHOTOS.design, PHOTOS.marketing, PHOTOS.business],
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return h >>> 0;
}

/** Demo companies have their own cover photo, found by the logo's file name. Real companies: undefined. */
export function demoCover(logo: unknown): string | undefined {
  const key = typeof logo === 'string' ? logo.match(/\/demo\/logos\/([a-z]+)\.svg$/)?.[1] : undefined;
  if (!key) return undefined;
  if (MARKET_ALTS[key]) return `/demo/market/${key}-1.webp`;
  const own: Record<string, string> = { maru: 'demo-buyer', haneul: 'demo-provider' };
  return `/demo/covers/${own[key] || key}.webp`;
}

export function coverFor(p: Provider): { src: string; x: number; y: number; zoom: number } {
  const cat = (Array.isArray(p.categoryId) ? p.categoryId[0] : p.categoryId) as CategoryId;
  const set = COVER_SET[cat] || COVER_SET['it-software'];
  const h = hash(String(p.id));
  const photo = set[h % set.length];
  const at = (range: [number, number], bits: number) =>
    range[0] + (((h >>> bits) % 1000) / 1000) * (range[1] - range[0]);
  return {
    src: photo.src,
    x: Math.round(at(photo.x, 4)),
    y: Math.round(at(photo.y, 12)),
    zoom: 1.05 + ((h >>> 20) % 36) / 100, // 1.05..1.40
  };
}

// ---------- Budget slider ----------
export const BUDGET_MAX = 300; // "$300+/hr" = no limit
export const BUDGET_STEP = 10;
