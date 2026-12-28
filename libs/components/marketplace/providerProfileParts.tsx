import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { initialsAvatarUrl } from '../../utils/initialsAvatar';
import { GRAPHQL_URL } from '@/config/urls';
import { tr } from '../../i18n';
import { MARKET_ALTS } from '../../content/photos';

export type ProviderProfileProps =
  {
    providerId: string | null; onBrowseServices: () => void; onSelectProvider?: (id: string) => void;
  };

/* This page shows only what the provider (or the platform) really saved. An empty field is left out. */

export const card = 'rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_1px_8px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-8';

export const chip = 'rounded-full border border-slate-100 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300';

export const primaryButton = 'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-base font-semibold text-white transition-colors hover:bg-indigo-700 sm:w-auto';

export const secondaryButton = 'inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto';

/** Relative upload paths are served by our API. */
export function imageUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${GRAPHQL_URL.replace('/graphql', '')}/${path.replace(/^\//, '')}`;
}

/** Only real web links become clickable (a saved "javascript:" value must never run). */
export function webUrl(value: string | null | undefined): string | null {
  const raw = (value || '').trim();
  if (!raw) return null;
  const url = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  return /^https?:\/\//i.test(url) ? url : null;
}

/**
 * The server does not send `myRating` on this query (it has no login guard), so the browser remembers it,
 * per user and provider. This matters: sending the same number of stars again removes the rating.
 */
export function ratingKey(orgId: string): string {
  try {
    const token = localStorage.getItem('accessToken') || '';
    const user = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return `smeconnect:myRating:${user._id}:${orgId}`;
  } catch {
    return '';
  }
}

export const list = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value ? [value] : []).filter((v): v is string => typeof v === 'string' && !!v.trim());

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className={card}>
    <h2 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
    {children}
  </section>
);

export const Chips: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-3">
    {items.map((item) => (
      <li key={item} className={chip}>{item}</li>
    ))}
  </ul>
);

/** Profile picture, with initials when there is none or it cannot be loaded. */
export const Picture: React.FC<{ name: string; src: string }> = ({ name, src }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <img
      src={src && !failed ? src : initialsAvatarUrl(name, 256)}
      alt={tr('{name} profile picture', { name: name })}
      onError={() => setFailed(true)}
      className="h-28 w-28 rounded-2xl border-4 border-white bg-slate-100 object-cover shadow-md dark:border-slate-900 dark:bg-slate-800 sm:h-36 sm:w-36"
    />
  );
};

export const MARKET_PHOTO = /\/demo\/market\/([a-z]+)-([1-4])\.webp$/;

export const photoAlt = (src: string): string => {
  const [, key, n] = src.match(MARKET_PHOTO) || [];
  const alt = MARKET_ALTS[key]?.[Number(n) - 1];
  return alt ? tr(alt) : '';
};

/** One large photo and four small ones to choose from. Every box has a fixed ratio, so nothing moves while loading. */
export const Gallery: React.FC<{ photos: string[] }> = ({ photos }) => {
  const [at, setAt] = useState(0);
  const small = (src: string) => src.replace('.webp', '-640.webp');
  return (
    <section className={card} aria-label={tr('Photos')}>
      <img
        src={photos[at]}
        srcSet={`${small(photos[at])} 640w, ${photos[at]} 1280w`}
        sizes="(min-width: 1024px) 700px, 100vw"
        alt={photoAlt(photos[at])}
        width={1280}
        height={853}
        className="aspect-[3/2] h-auto w-full rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
      />
      <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {photos.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setAt(i)}
              aria-pressed={i === at}
              aria-label={photoAlt(src)}
              className={`block w-full overflow-hidden rounded-lg !p-0 ring-2 ${i === at ? 'ring-indigo-600' : 'ring-transparent'}`}
            >
              <img src={small(src)} alt="" loading="lazy" width={640} height={427} className="aspect-[3/2] h-auto w-full bg-slate-100 object-cover dark:bg-slate-800" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const StatusScreen: React.FC<{ title: string; text: string; children: React.ReactNode }> = ({ title, text, children }) => (
  <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
    <div className={`${card} max-w-md text-center`}>
      <AlertCircle className="mx-auto mb-4 h-8 w-8 text-slate-400" />
      <h1 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">{text}</p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  </div>
);

export const Skeleton = () => (
  <div className="min-h-screen bg-slate-50 py-8 dark:bg-slate-950" aria-label={tr('Loading provider profile')}>
    <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-4">
      <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  </div>
);
