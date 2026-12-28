import React from 'react';
import { DemoBadge } from '../admin/Badges';
import Image from 'next/image';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import type { Provider } from '../../types/index';
import { initialsAvatarUrl, showInitialsOnError } from '../../utils/initialsAvatar';
import { coverFor, demoCover, hasRating, priceDisplay, ratingLabel, subCategoryLabel, placeName } from './providerDisplay';
import Flag, { flagCode } from '../common/Flag';
import { msg, tr } from '../../i18n';
import { MARKET_ALTS } from '../../content/photos';

const CATEGORY_NAMES: Record<string, string> = {
  'it-software': msg('IT & Software'),
  business: msg('Business Services'),
  'marketing-sales': msg('Marketing & Sales'),
  'design-creative': msg('Design & Creative'),
};

interface ProviderCardProps {
  provider: Provider;
  onSelect: (id: string) => void;
  /** Turns an API image path into a full URL (the marketplace page knows the API address). */
  resolveImage?: (path: string) => string;
}

function ProviderCardCover({ market, cover }: { market: string | undefined; cover: any }) {
  return (
    <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
      <Image
        // Our sample photos have a ready 640px copy for cards.
        src={market ? cover.src.replace('.webp', '-640.webp') : cover.src}
        unoptimized={!!market}
        alt={market ? tr(MARKET_ALTS[market][0]) : ''}
        fill
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 45vw, 100vw"
        className="object-cover"
        style={{
          objectPosition: `${cover.x}% ${cover.y}%`,
          transform: `scale(${cover.zoom})`,
          transformOrigin: `${cover.x}% ${cover.y}%`,
        }}
      />
    </div>
  );
}

function ProviderCardBody({ provider, place, flag, price }: Record<'provider' | 'price', any> & { place: string; flag: string }) {
  return (
    <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-3">
      <div className="space-y-2">
        <h3 className="line-clamp-2 break-words font-sans text-lg font-bold leading-snug text-slate-900 dark:text-white">{provider.name}</h3>
        <DemoBadge show={provider.isDemo} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
            {subCategoryLabel(provider.subCategory)}
          </span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {hasRating(provider) ? (
              <>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {ratingLabel(provider)}
                {provider.reviewsCount > 0 && (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">({provider.reviewsCount})</span>
                )}
              </>
            ) : (
              <span className="rounded bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">{tr('New')}</span>
            )}
          </span>
        </div>
        {place && (
          <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            {flag ? <Flag code={flag} /> : <MapPin className="h-3.5 w-3.5" />}
            <span className="truncate">{place}</span>
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/5">
        <div className="flex items-baseline gap-1.5">
          {price.label && <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{price.label}</span>}
          <span className={price.unit || price.label ? 'text-base font-bold text-slate-900 dark:text-white' : 'text-sm font-semibold text-slate-600 dark:text-slate-300'}>
            {price.value}
          </span>
          {price.unit && <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{price.unit}</span>}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors duration-300 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-900/30 dark:text-indigo-300 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
          {tr('See details')}
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

/**
 * One provider in the marketplace list.
 * Cover = our category photo with a crop that is different per provider but always the same for the same one.
 * The avatar (logo or initials) overlaps the bottom edge of the cover.
 */
const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onSelect, resolveImage }) => {
  const own = demoCover(provider.avatar);
  const market = own?.match(/\/demo\/market\/([a-z]+)-1\.webp$/)?.[1];
  const category = CATEGORY_NAMES[String(Array.isArray(provider.categoryId) ? provider.categoryId[0] : provider.categoryId)];
  const cover = own ? { src: own, x: 50, y: 50, zoom: 1 } : coverFor(provider);
  const price = priceDisplay(provider);
  const flag = flagCode(provider.flag) || flagCode(provider.location);
  const place = placeName(provider.city, provider.location);
  const logo = provider.avatar ? (resolveImage ? resolveImage(provider.avatar) : provider.avatar) : '';

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={() => onSelect(provider.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(provider.id);
        }
      }}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-slate-900 dark:hover:border-indigo-400"
    >
      {/* Cover photo */}
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {/* Outer layer zooms ~5% on hover; inner image has its own fixed crop zoom */}
        <ProviderCardCover market={market} cover={cover} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
        {category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-sm">{tr(category)}</span>
        )}
      </div>

      {/* Avatar overlaps the bottom edge of the cover */}
      <div className="relative px-5">
        <img
          src={logo || initialsAvatarUrl(provider.name, 112)}
          alt={provider.name}
          loading="lazy"
          onError={(e) => showInitialsOnError(e, provider.name)}
          className="-mt-7 h-14 w-14 rounded-full border-4 border-white bg-indigo-600 object-cover shadow-sm dark:border-slate-900"
        />
      </div>

      <ProviderCardBody provider={provider} place={place} flag={flag} price={price} />
    </div>
  );
};

export default ProviderCard;
