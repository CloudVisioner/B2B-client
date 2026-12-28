import { card, primaryButton, secondaryButton } from './providerProfileParts';
import { tr } from '../../i18n';
import { Globe, Mail, Phone, Star } from 'lucide-react';

type ProviderProfileSidebarProps =
  Record<'facts' | 'org' | 'socials' | 'setHovered' | 'setReviewText', any>
  & {
    price: { label: string; value: string; unit: string; }; postRequest: () => Promise<boolean>; hasContact: boolean;
    website: string | null; myRating: number; saving: boolean; rate: (rating: number) => Promise<void>;
    hovered: number; reviewText: string; saveReview: () => Promise<void>;
  };

function ProviderProfileSidebarFacts({ facts }: Pick<ProviderProfileSidebarProps, 'facts'>) {
  return (
    facts.length > 0 && (
      <dl className="mt-6 space-y-4 border-t border-slate-100 pt-6 dark:border-slate-800">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start justify-between gap-4 text-sm">
            <dt className="inline-flex flex-shrink-0 items-center gap-2 text-slate-500 dark:text-slate-400">
              <Icon className="h-4 w-4" /> {label}
            </dt>
            <dd className="text-right font-semibold text-slate-800 dark:text-slate-200">{value}</dd>
          </div>
        ))}
      </dl>
    )
  );
}

type ProviderRatingFormProps = Pick<ProviderProfileSidebarProps, 'org' | 'myRating' | 'setHovered' | 'saving' | 'rate' | 'hovered' | 'reviewText' | 'setReviewText' | 'saveReview'>;

function ProviderRatingForm({ org, myRating, setHovered, saving, rate, hovered, reviewText, setReviewText, saveReview }: ProviderRatingFormProps) {
  return (
    org.canRate && (
      <div className={card}>
        <h2 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
          {myRating ? tr('Your rating') : tr('Rate this provider')}
        </h2>
        <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              disabled={saving}
              aria-label={tr('{star} star{s}', { star: star, s: star === 1 ? '' : 's' })}
              aria-pressed={star === myRating}
              onMouseEnter={() => setHovered(star)}
              onClick={() => rate(star)}
              className="rounded-lg !p-1 disabled:opacity-50"
            >
              <Star className={`h-7 w-7 ${star <= (hovered || myRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
            </button>
          ))}
        </div>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          maxLength={500}
          rows={3}
          aria-label={tr('Your review')}
          placeholder={tr('Write a short review (optional)')}
          className="mt-3 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">{reviewText.length} / 500</span>
          <button type="button" onClick={saveReview} disabled={saving || !myRating} className={`${secondaryButton} disabled:opacity-50`}>
            {tr('Save review')}
          </button>
        </div>
      </div>
    )
  );
}

export function ProviderProfileSidebar({ price, postRequest, facts, hasContact, website, org, socials, myRating, setHovered, saving, rate, hovered, reviewText, setReviewText, saveReview }: ProviderProfileSidebarProps) {
  return (
    <aside className="space-y-8 lg:sticky lg:top-28">
      <div className={card}>
        <p className="text-sm text-slate-500 dark:text-slate-400">{price.label}</p>
        <p className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
          {price.value}
          <span className="text-base font-medium text-slate-500">{price.unit}</span>
        </p>
        <button type="button" onClick={postRequest} className={`${primaryButton} !w-full !py-3`}>{tr('Post a job')}</button>
        <ProviderProfileSidebarFacts facts={facts} />
      </div>

      {hasContact && (
        <div className={card}>
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">{tr('Contact')}</h2>
          <ul className="space-y-3 break-all text-sm text-slate-600 dark:text-slate-300">
            {website && (
              <li>
                <a href={website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-indigo-600 hover:underline dark:text-indigo-400">
                  <Globe className="h-4 w-4 flex-shrink-0" />{' '}{tr('Website')}
                </a>
              </li>
            )}
            {org.organizationEmail && (
              <li>
                <a href={`mailto:${org.organizationEmail}`} className="inline-flex items-center gap-2 hover:text-indigo-600">
                  <Mail className="h-4 w-4 flex-shrink-0" /> {org.organizationEmail}
                </a>
              </li>
            )}
            {org.organizationPhoneNumber && (
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 flex-shrink-0" /> {org.organizationPhoneNumber}</li>
            )}
            {socials.map(({ label, icon: Icon, href }) => (
              <li key={label}>
                <a href={href!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-indigo-600">
                  <Icon className="h-4 w-4 flex-shrink-0" /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!org.canRate && (
        <p className={`${card} text-sm text-slate-500`}>{tr('You can rate after a completed order with this company.')}</p>
      )}

      <ProviderRatingForm org={org} myRating={myRating} setHovered={setHovered} saving={saving} rate={rate} hovered={hovered} reviewText={reviewText} setReviewText={setReviewText} saveReview={saveReview} />
    </aside>
  );
}
