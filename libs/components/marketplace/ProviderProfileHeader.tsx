import { demoCover } from './providerDisplay';
import { Picture } from './providerProfileParts';
import { DemoBadge } from '../admin/Badges';
import { MapPin, Star } from 'lucide-react';
import { tr, plural, msg } from '../../i18n';

type ProviderProfileHeaderProps =
  {
    org: any; photos: { title: string; image: string; }[]; name: string; picture: string; headline: string;
    place: string; reviews: number; average: number;
  };

export function ProviderProfileHeader({ photos, org, name, picture, headline, place, reviews, average }: ProviderProfileHeaderProps) {
  return (
    <header className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_1px_8px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
      {photos.length ? null : demoCover(org.organizationImage) ? (
        <img src={demoCover(org.organizationImage)} alt="" width={1600} height={600} className="aspect-[8/3] max-h-64 w-full object-cover" />
      ) : (
        <div className="h-40 bg-gradient-to-br from-indigo-100 via-purple-50 to-white dark:from-indigo-950/70 dark:via-purple-950/30 dark:to-slate-900" />
      )}
      <div className="px-6 pb-8 sm:px-10 sm:pb-10">
        <div className={photos.length ? 'pt-8' : '-mt-14 sm:-mt-16'}>
          <Picture name={name} src={picture} />
        </div>
        <div className="mt-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-3xl font-bold text-slate-900 dark:text-white">{name}</h1>
              <DemoBadge show={org.isDemo} />
            </div>
            {headline && <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">{headline}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
              {place && (
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {place}</span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {reviews > 0 ? plural(reviews, msg('{average} ({n} rating)'), msg('{average} ({n} ratings)'), { average: average.toFixed(1) }) : tr('No reviews yet')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
