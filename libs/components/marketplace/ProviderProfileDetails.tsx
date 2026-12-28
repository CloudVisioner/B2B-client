import { imageUrl, Section, Chips, Gallery } from './providerProfileParts';
import { tr, currency } from '../../i18n';
import { BadgeCheck, Star } from 'lucide-react';

type ProviderProfileDetailsProps =
  {
    org: any; photos: { title: string; image: string; }[]; about: string; name: string; services: string[];
    priced: { name: string; price?: number | undefined; unit?: string | undefined; }[];
    portfolio: { title: string; image: string; }[];
    written: { rating: number; comment: string; authorName?: string | undefined; projectTitle?: string | undefined; createdAt: string; }[];
    skills: string[]; industries: string[];
  };

function ProviderProfileDetailsServices({ services }: Pick<ProviderProfileDetailsProps, 'services'>) {
  return (
    services.length > 0 && (
      <Section title={tr('Services')}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service} className="flex items-center gap-3 rounded-xl border border-slate-100 px-5 py-4 font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
              <BadgeCheck className="h-5 w-5 flex-shrink-0 text-indigo-600 dark:text-indigo-400" />
              {service}
            </li>
          ))}
        </ul>
      </Section>
    )
  );
}

function ProviderProfileDetailsPrices({ priced }: Pick<ProviderProfileDetailsProps, 'priced'>) {
  return (
    priced.length > 0 && (
      <Section title={tr('Prices')}>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {priced.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-4 py-3">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{tr(s.name)}</span>
              {s.price ? (
                <span className="shrink-0 text-sm text-slate-500">
                  {tr('from')}{' '}<span className="text-base font-bold text-slate-900 dark:text-white">{currency()}{s.price.toLocaleString('en-US')}</span>
                  {s.unit ? ` / ${s.unit}` : ''}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>
    )
  );
}

export function ProviderProfileDetails({ photos, org, about, name, services, priced, portfolio, written, skills, industries }: ProviderProfileDetailsProps) {
  return (
    <div className="min-w-0 space-y-8">
      {photos.length > 0 && <Gallery key={org._id} photos={photos.map((item) => item.image)} />}
      <Section title={tr('About')}>
        <p className="max-w-[70ch] whitespace-pre-line break-words text-[17px] leading-8 text-slate-600 dark:text-slate-300">
          {about || tr('{name} has not written a description yet.', { name: name })}
        </p>
      </Section>
      <ProviderProfileDetailsServices services={services} />
      <ProviderProfileDetailsPrices priced={priced} />
      {portfolio.length > 0 && (
        <Section title={tr('Portfolio')}>
          <ul className="grid gap-4 sm:grid-cols-3">
            {portfolio.map((item) => (
              <li key={item.title}>
                <img src={imageUrl(item.image)} alt={item.title} loading="lazy" className="aspect-[3/2] w-full rounded-xl bg-slate-100 object-cover dark:bg-slate-800" />
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{item.title}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {written.length > 0 && (
        <Section title={tr('Reviews from completed orders')}>
          <ul className="space-y-5">
            {written.map((r) => (
              <li key={`${r.authorName}-${r.projectTitle}`} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0 dark:border-slate-800">
                <div className="flex gap-0.5" aria-label={tr('{rating} of 5 stars', { rating: r.rating })}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className={`h-4 w-4 ${star <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                  ))}
                </div>
                <p className="mt-2 text-slate-700 dark:text-slate-300">{r.comment}</p>
                <p className="mt-1 text-sm text-slate-500">{[r.authorName, r.projectTitle].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {skills.length > 0 && (
        <Section title={tr('Skills')}><Chips items={skills} /></Section>
      )}
      {industries.length > 0 && (
        <Section title={tr('Industries')}><Chips items={industries} /></Section>
      )}
    </div>
  );
}
