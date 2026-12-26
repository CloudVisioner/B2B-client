import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useMutation } from '@apollo/client';
import {
  AlertCircle, BadgeCheck, Briefcase, Building2, Calendar, Github, Globe,
  Linkedin, Mail, MapPin, Phone, Star, Twitter, Users, Wallet,
} from 'lucide-react';
import { errorKind, friendlyError } from '../../utils/friendlyError';
import { toastError } from '../../utils/toast';
import { initialsAvatarUrl } from '../../utils/initialsAvatar';
import { GET_PROVIDER_DETAIL, GET_PROVIDER_DETAIL_FALLBACK } from '../../../apollo/user/query';
import { RATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { getHeaders } from '../../../apollo/utils';
import { isLoggedIn } from '../../auth';
import { GRAPHQL_URL } from '@/config/urls';
import { CATEGORIES } from './Marketplace';
import { mapCategoryFromBackend, mapSubCategoryFromBackend } from '../../utils/providerMapper';

interface ProviderProfileProps {
  providerId: string | null;
  onBrowseServices: () => void;
  onSelectProvider?: (id: string) => void;
}

/* This page shows only what the provider (or the platform) really saved. An empty field is left out. */

const card = 'rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_1px_8px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-8';
const chip = 'rounded-full border border-slate-100 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300';
const primaryButton = 'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-base font-semibold text-white transition-colors hover:bg-indigo-700 sm:w-auto';
const secondaryButton = 'inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto';

/** Relative upload paths are served by our API. */
function imageUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${GRAPHQL_URL.replace('/graphql', '')}/${path.replace(/^\//, '')}`;
}

/** Only real web links become clickable (a saved "javascript:" value must never run). */
function webUrl(value: string | null | undefined): string | null {
  const raw = (value || '').trim();
  if (!raw) return null;
  const url = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  return /^https?:\/\//i.test(url) ? url : null;
}

/**
 * The server does not send `myRating` on this query (it has no login guard), so the browser remembers it,
 * per user and provider. This matters: sending the same number of stars again removes the rating.
 */
function ratingKey(orgId: string): string {
  try {
    const token = localStorage.getItem('accessToken') || '';
    const user = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return `smeconnect:myRating:${user._id}:${orgId}`;
  } catch {
    return '';
  }
}

const list = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value ? [value] : []).filter((v): v is string => typeof v === 'string' && !!v.trim());

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className={card}>
    <h2 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
    {children}
  </section>
);

const Chips: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-3">
    {items.map((item) => (
      <li key={item} className={chip}>{item}</li>
    ))}
  </ul>
);

/** Profile picture, with initials when there is none or it cannot be loaded. */
const Picture: React.FC<{ name: string; src: string }> = ({ name, src }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <img
      src={src && !failed ? src : initialsAvatarUrl(name, 256)}
      alt={`${name} profile picture`}
      onError={() => setFailed(true)}
      className="h-28 w-28 rounded-2xl border-4 border-white bg-slate-100 object-cover shadow-md dark:border-slate-900 dark:bg-slate-800 sm:h-36 sm:w-36"
    />
  );
};

const StatusScreen: React.FC<{ title: string; text: string; children: React.ReactNode }> = ({ title, text, children }) => (
  <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
    <div className={`${card} max-w-md text-center`}>
      <AlertCircle className="mx-auto mb-4 h-8 w-8 text-slate-400" />
      <h1 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">{text}</p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  </div>
);

const Skeleton = () => (
  <div className="min-h-screen bg-slate-50 py-8 dark:bg-slate-950" aria-label="Loading provider profile">
    <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-4">
      <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  </div>
);

const ProviderProfile: React.FC<ProviderProfileProps> = ({ providerId, onBrowseServices }) => {
  const router = useRouter();
  const [useFallbackQuery, setUseFallbackQuery] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  // The login is stored in the browser, so read it after mounting (the server does not know it).
  // null = not known yet. The query waits, so a logged-in user gets their rating and contact details.
  const [login, setLogin] = useState<boolean | null>(null);
  useEffect(() => setLogin(isLoggedIn()), []);
  const loggedIn = login === true;

  const query = useFallbackQuery ? GET_PROVIDER_DETAIL_FALLBACK : GET_PROVIDER_DETAIL;
  const context = { headers: loggedIn ? getHeaders() : {} };
  const variables = { orgId: providerId || '' };

  const { data, loading, error, refetch } = useQuery(query, {
    variables,
    skip: !providerId || login === null,
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context,
  });

  const [rateOrganization, { loading: saving }] = useMutation(RATE_ORGANIZATION, {
    context,
    refetchQueries: [{ query, variables, context }],
  });

  // Old records can have no average rating; ask again without that field.
  useEffect(() => {
    if (error && !useFallbackQuery && error.message?.includes('orgAverageRating')) setUseFallbackQuery(true);
    else if (error) console.error('Error fetching provider detail:', error);
  }, [error, useFallbackQuery]);

  const org = data?.getProviderDetail;

  useEffect(() => {
    if (!org?._id) return;
    const key = ratingKey(org._id);
    setMyRating(Number(org.myRating) || Number(key && localStorage.getItem(key)) || 0);
  }, [org?._id, org?.myRating]);

  if (!org) {
    if (!providerId || login === null || loading) return <Skeleton />;
    const notFound = !error || errorKind(error) === 'not-found';
    return (
      <StatusScreen
        title={notFound ? 'Provider not found' : 'Could not load this provider'}
        text={notFound ? "This provider doesn't exist or is no longer available." : friendlyError(error, 'this provider')}
      >
        {!notFound && (
          <button type="button" onClick={() => refetch()} className={`${primaryButton} !w-full`}>Try again</button>
        )}
        <button type="button" onClick={onBrowseServices} className={`${secondaryButton} !w-full`}>Browse providers</button>
      </StatusScreen>
    );
  }

  const name: string = org.organizationName || 'Provider';
  const categories = list(org.categoryId)
    .map((id) => CATEGORIES.find((c) => c.id === mapCategoryFromBackend(id)))
    .filter((c): c is (typeof CATEGORIES)[number] => !!c);
  const services = list(org.subCategory).map((value) => {
    const id = mapSubCategoryFromBackend(value) as string;
    for (const category of CATEGORIES) {
      const found = category.subCategories.find((s) => s.id === id);
      if (found) return found.name;
    }
    return value;
  });
  const skills = Array.from(new Set([...list(org.orgSkills), ...list(org.organizationSpecialties)]));
  const industries = list(org.industries);
  const headline: string = org.serviceTitle || services.join(' · ') || categories.map((c) => c.name).join(' · ');
  const about: string = org.bio || org.organizationDescription || '';
  const place = [org.orgCity, org.organizationCountry || org.organizationLocation].filter(Boolean).join(', ');
  const reviews = Number(org.reviewsCount) || 0;
  const average = Number(org.orgAverageRating) || 0;
  const hourly = Number(org.organizationHourlyRate) || 0;
  const picture = imageUrl(org.organizationImage || org.avatar || org.orgOwnerData?.userImage);
  const website = webUrl(org.organizationWebsiteUrl);
  const socials = [
    { label: 'LinkedIn', icon: Linkedin, href: webUrl(org.linkedIn) },
    { label: 'Twitter', icon: Twitter, href: webUrl(org.twitter) },
    { label: 'GitHub', icon: Github, href: webUrl(org.github) },
  ].filter((s) => s.href);

  const price = hourly > 0
    ? { label: 'Hourly rate', value: `$${hourly.toLocaleString()}`, unit: '/hr' }
    : org.budgetRange
      ? { label: 'Project budget', value: `$${org.budgetRange}`, unit: '' }
      : { label: 'Price', value: 'On request', unit: '' };

  const hasContact = !!(website || org.organizationEmail || org.organizationPhoneNumber || socials.length);

  // Show the saved flag only when it is an emoji, not a code or a file path.
  const flag = /^\p{Regional_Indicator}{2}$/u.test(org.flag || '') ? org.flag : '';

  const facts = [
    { icon: Briefcase, label: 'Category', value: categories.map((c) => c.name).join(', ') },
    { icon: Users, label: 'Team size', value: org.organizationTeamSize > 0 ? `${org.organizationTeamSize} people` : '' },
    { icon: Calendar, label: 'Founded', value: org.establishmentYear ? String(org.establishmentYear) : '' },
    { icon: Building2, label: 'Projects', value: org.orgTotalProjects > 0 ? String(org.orgTotalProjects) : '' },
    { icon: Wallet, label: 'Minimum project', value: org.minProjectSize > 0 ? `$${org.minProjectSize.toLocaleString()}` : '' },
    { icon: MapPin, label: 'Location', value: place ? [flag, place].filter(Boolean).join(' ') : '' },
  ].filter((f) => f.value);

  const postRequest = () => router.push(loggedIn ? '/post-job' : '/login');

  const rate = async (rating: number) => {
    if (!loggedIn) return void router.push('/login');
    if (rating === myRating) return;
    const before = myRating;
    setMyRating(rating);
    try {
      await rateOrganization({ variables: { input: { orgId: providerId, rating } } });
      const key = ratingKey(providerId || '');
      if (key) localStorage.setItem(key, String(rating));
    } catch (err) {
      setMyRating(before);
      toastError(err as Error, 'Could not save your rating.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] pb-20 pt-8 dark:bg-[#0f172a]">
      <div className="mx-auto max-w-6xl space-y-8 px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
        {/* A div, not <nav>: a global style pins every <nav> to the top of the page. */}
        <div role="navigation" aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/marketplace" className="hover:text-indigo-600">Marketplace</Link>
          <span>/</span>
          {categories[0] && (
            <>
              <Link href={`/marketplace?category=${categories[0].id}`} className="hover:text-indigo-600">{categories[0].name}</Link>
              <span>/</span>
            </>
          )}
          <span className="text-slate-700 dark:text-slate-300">{name}</span>
        </div>
          <button type="button" onClick={onBrowseServices} className="text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400">
            ← Back to results
          </button>
        </div>

        {/* ---------- header ---------- */}
        <header className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_1px_8px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
          <div className="h-40 bg-gradient-to-br from-indigo-100 via-purple-50 to-white dark:from-indigo-950/70 dark:via-purple-950/30 dark:to-slate-900" />
          <div className="px-6 pb-8 sm:px-10 sm:pb-10">
            <div className="-mt-14 sm:-mt-16">
              <Picture name={name} src={picture} />
            </div>
            <div className="mt-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="break-words text-3xl font-bold text-slate-900 dark:text-white">{name}</h1>
                  {org.orgVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      <BadgeCheck className="h-4 w-4" /> Verified
                    </span>
                  )}
                </div>
                {headline && <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">{headline}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                  {place && (
                    <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {place}</span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {reviews > 0 ? `${average.toFixed(1)} (${reviews} rating${reviews === 1 ? '' : 's'})` : 'No reviews yet'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ---------- body ---------- */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-8">
            <Section title="About">
              <p className="max-w-[70ch] whitespace-pre-line break-words text-[17px] leading-8 text-slate-600 dark:text-slate-300">
                {about || `${name} has not written a description yet.`}
              </p>
            </Section>
            {services.length > 0 && (
              <Section title="Services">
                <ul className="grid gap-4 sm:grid-cols-2">
                  {services.map((service) => (
                    <li key={service} className="flex items-center gap-3 rounded-xl border border-slate-100 px-5 py-4 font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
                      <BadgeCheck className="h-5 w-5 flex-shrink-0 text-indigo-600 dark:text-indigo-400" />
                      {service}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {skills.length > 0 && (
              <Section title="Skills"><Chips items={skills} /></Section>
            )}
            {industries.length > 0 && (
              <Section title="Industries"><Chips items={industries} /></Section>
            )}
          </div>

          <aside className="space-y-8 lg:sticky lg:top-28">
            <div className={card}>
              <p className="text-sm text-slate-500 dark:text-slate-400">{price.label}</p>
              <p className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
                {price.value}
                <span className="text-base font-medium text-slate-500">{price.unit}</span>
              </p>
              <button type="button" onClick={postRequest} className={`${primaryButton} !w-full !py-3`}>Post a job</button>
              {facts.length > 0 && (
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
              )}
            </div>

            {hasContact && (
              <div className={card}>
                <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">Contact</h2>
                <ul className="space-y-3 break-all text-sm text-slate-600 dark:text-slate-300">
                  {website && (
                    <li>
                      <a href={website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-indigo-600 hover:underline dark:text-indigo-400">
                        <Globe className="h-4 w-4 flex-shrink-0" /> Website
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

            {loggedIn && (
              <div className={card}>
                <h2 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
                  {myRating ? 'Your rating' : 'Rate this provider'}
                </h2>
                <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={saving}
                      aria-label={`${star} star${star === 1 ? '' : 's'}`}
                      aria-pressed={star === myRating}
                      onMouseEnter={() => setHovered(star)}
                      onClick={() => rate(star)}
                      className="rounded-lg !p-1 disabled:opacity-50"
                    >
                      <Star className={`h-7 w-7 ${star <= (hovered || myRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ProviderProfile;
