import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useMutation } from '@apollo/client';
import { Briefcase, Building2, Calendar, Clock, Github, Linkedin, MapPin, Twitter, Users, Wallet } from 'lucide-react';
import { errorKind, friendlyError } from '../../utils/friendlyError';
import { showToast, toastError } from '../../utils/toast';
import { GET_PROVIDER_DETAIL } from '../../../apollo/user/query';
import { RATE_ORGANIZATION } from '../../../apollo/user/mutation';
import { getHeaders } from '../../../apollo/utils';
import { isLoggedIn } from '../../auth';
import { CATEGORIES } from './marketplaceCategories';
import { mapCategoryFromBackend, mapSubCategoryFromBackend } from '../../utils/providerMapper';
import { tr, msg, currency, plural } from '../../i18n';
import { placeName } from './providerDisplay';
import Flag, { flagCode } from '../common/Flag';

import { ProviderProfileProps, primaryButton, secondaryButton, imageUrl, webUrl, ratingKey, list, MARKET_PHOTO, StatusScreen, Skeleton } from './providerProfileParts';
import { ProviderProfileSidebar } from './ProviderProfileSidebar';
import { ProviderProfileDetails } from './ProviderProfileDetails';
import { ProviderProfileHeader } from './ProviderProfileHeader';

type ProviderProfileBodyProps = Record<'photos' | 'org' | 'priced' | 'portfolio' | 'written' | 'price' | 'postRequest' | 'facts' | 'socials' | 'rate' | 'saveReview', any>
  & { about: string; name: string; services: string[]; skills: string[]; industries: string[]; hasContact: boolean; website: string | null; myRating: number; setHovered: React.Dispatch<React.SetStateAction<number>>; saving: boolean; hovered: number; reviewText: string; setReviewText: React.Dispatch<React.SetStateAction<string>> };

function ProviderProfileBody({ photos, org, about, name, services, priced, portfolio, written, skills, industries, price, postRequest, facts, hasContact, website, socials, myRating, setHovered, saving, rate, hovered, reviewText, setReviewText, saveReview }: ProviderProfileBodyProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_20rem]">
      <ProviderProfileDetails
        photos={photos}
        org={org}
        about={about}
        name={name}
        services={services}
        priced={priced}
        portfolio={portfolio}
        written={written}
        skills={skills}
        industries={industries}
      />

      <ProviderProfileSidebar
        price={price}
        postRequest={postRequest}
        facts={facts}
        hasContact={hasContact}
        website={website}
        org={org}
        socials={socials}
        myRating={myRating}
        setHovered={setHovered}
        saving={saving}
        rate={rate}
        hovered={hovered}
        reviewText={reviewText}
        setReviewText={setReviewText}
        saveReview={saveReview}
      />
    </div>
  );
}

type ProviderProfileBreadcrumbProps = Record<'categories' | 'photos' | 'org' | 'priced' | 'portfolio' | 'written' | 'price' | 'postRequest' | 'facts' | 'socials' | 'rate' | 'saveReview', any>
  & { name: string; onBrowseServices: () => void; picture: string; headline: string; place: string; reviews: number; average: number; about: string; services: string[]; skills: string[]; industries: string[]; hasContact: boolean; website: string | null; myRating: number; setHovered: React.Dispatch<React.SetStateAction<number>>; saving: boolean; hovered: number; reviewText: string; setReviewText: React.Dispatch<React.SetStateAction<string>> };

function ProviderProfileBreadcrumb({ categories, name, onBrowseServices, photos, org, picture, headline, place, reviews, average, about, services, priced, portfolio, written, skills, industries, price, postRequest, facts, hasContact, website, socials, myRating, setHovered, saving, rate, hovered, reviewText, setReviewText, saveReview }: ProviderProfileBreadcrumbProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
      {/* A div, not <nav>: a global style pins every <nav> to the top of the page. */}
      <div role="navigation" aria-label={tr('Breadcrumb')} className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/marketplace" className="hover:text-indigo-600">{tr('Marketplace')}</Link>
        <span>/</span>
        {categories[0] && (
          <>
            <Link href={`/marketplace?category=${categories[0].id}`} className="hover:text-indigo-600">{tr(categories[0].name)}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-slate-700 dark:text-slate-300">{name}</span>
      </div>
        <button type="button" onClick={onBrowseServices} className="text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400">
          {tr('← Back to results')}
        </button>
      </div>

      {/* ---------- header ---------- */}
      <ProviderProfileHeader
        photos={photos}
        org={org}
        name={name}
        picture={picture}
        headline={headline}
        place={place}
        reviews={reviews}
        average={average}
      />

      {/* ---------- body ---------- */}
      <ProviderProfileBody photos={photos} org={org} about={about} name={name} services={services} priced={priced} portfolio={portfolio} written={written} skills={skills} industries={industries} price={price} postRequest={postRequest} facts={facts} hasContact={hasContact} website={website} socials={socials} myRating={myRating} setHovered={setHovered} saving={saving} rate={rate} hovered={hovered} reviewText={reviewText} setReviewText={setReviewText} saveReview={saveReview} />
    </div>
  );
}

function useProviderProfileData({ providerId, setMyRating }: { providerId: string | null; setMyRating: React.Dispatch<React.SetStateAction<number>> }) {
  const [reviewText, setReviewText] = useState('');
  // The login is stored in the browser, so read it after mounting (the server does not know it).
  // null = not known yet. The query waits, so a logged-in user gets their rating and contact details.
  const [login, setLogin] = useState<boolean | null>(null);
  useEffect(() => setLogin(isLoggedIn()), []);
  const loggedIn = login === true;

  const context = { headers: loggedIn ? getHeaders() : {} };
  const variables = { orgId: providerId || '' };

  const { data, loading, error, refetch } = useQuery(GET_PROVIDER_DETAIL, {
    variables,
    skip: !providerId || login === null,
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context,
  });

  const [rateOrganization, { loading: saving }] = useMutation(RATE_ORGANIZATION, {
    context,
    refetchQueries: [{ query: GET_PROVIDER_DETAIL, variables, context }],
  });

  useEffect(() => {
    if (error) console.warn(tr('Error fetching provider detail:'), error);
  }, [error]);

  const org = data?.getProviderDetail;

  useEffect(() => {
    if (!org?._id) return;
    const key = ratingKey(org._id);
    setMyRating(Number(org.myRating) || Number(key && localStorage.getItem(key)) || 0);
  }, [org?._id, org?.myRating]);

  useEffect(() => setReviewText(org?.myComment || ''), [org?._id, org?.myComment]);

  return { org, login, loading, error, refetch, loggedIn, rateOrganization, reviewText, saving, setReviewText };
}

/* This page shows only what the provider (or the platform) really saved. An empty field is left out. */

/** Relative upload paths are served by our API. */

/** Only real web links become clickable (a saved "javascript:" value must never run). */

/**
 * The server does not send `myRating` on this query (it has no login guard), so the browser remembers it,
 * per user and provider. This matters: sending the same number of stars again removes the rating.
 */

/** Profile picture, with initials when there is none or it cannot be loaded. */

/** One large photo and four small ones to choose from. Every box has a fixed ratio, so nothing moves while loading. */

const ProviderProfile: React.FC<ProviderProfileProps> = ({ providerId, onBrowseServices }) => {
  const router = useRouter();
  const [myRating, setMyRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const { org, login, loading, error, refetch, loggedIn, rateOrganization, reviewText, saving, setReviewText } = useProviderProfileData({ providerId, setMyRating });

  if (!org) {
    if (!providerId || login === null || loading) return <Skeleton />;
    const notFound = !error || errorKind(error) === 'not-found';
    return (
      <StatusScreen
        title={notFound ? tr('Provider not found') : tr('Could not load this provider')}
        text={notFound ? tr('This provider doesn\'t exist or is no longer available.') : friendlyError(error, msg('this provider'))}
      >
        {!notFound && (
          <button type="button" onClick={() => refetch()} className={`${primaryButton} !w-full`}>{tr('Try again')}</button>
        )}
        <button type="button" onClick={onBrowseServices} className={`${secondaryButton} !w-full`}>{tr('Browse providers')}</button>
      </StatusScreen>
    );
  }

  const name: string = org.organizationName || tr('Provider');
  const categories = list(org.categoryId)
    .map((id) => CATEGORIES.find((c) => c.id === mapCategoryFromBackend(id)))
    .filter((c): c is (typeof CATEGORIES)[number] => !!c);
  const services = list(org.subCategory).map((value) => {
    const id = mapSubCategoryFromBackend(value) as string;
    for (const category of CATEGORIES) {
      const found = category.subCategories.find((s) => s.id === id);
      if (found) return tr(found.name);
    }
    return value;
  });
  const skills = Array.from(new Set([...list(org.orgSkills), ...list(org.organizationSpecialties)]));
  const industries = list(org.industries);
  const headline: string = org.serviceTitle || services.join(' · ') || categories.map((c) => tr(c.name)).join(' · ');
  const about: string = org.bio || org.organizationDescription || '';
  const place = placeName(org.orgCity, org.organizationCountry || org.organizationLocation);
  const reviews = Number(org.reviewsCount) || 0;
  const average = Number(org.orgAverageRating) || 0;
  const hourly = Number(org.organizationHourlyRate) || 0;
  const picture = imageUrl(org.organizationImage || org.avatar || org.orgOwnerData?.userImage);
  const website = webUrl(org.organizationWebsiteUrl);
  const socials = [
    { label: 'LinkedIn', icon: Linkedin, href: webUrl(org.linkedIn) },
    { label: tr('Twitter'), icon: Twitter, href: webUrl(org.twitter) },
    { label: 'GitHub', icon: Github, href: webUrl(org.github) },
  ].filter((s) => s.href);

  const price = hourly > 0
    ? { label: tr('Hourly rate'), value: `${currency()}${hourly.toLocaleString()}`, unit: tr('/hr') }
    : org.budgetRange
      ? { label: tr('Project budget'), value: `${currency()}${org.budgetRange}`, unit: '' }
      : { label: tr('Price'), value: tr('On request'), unit: '' };

  const priced: Array<{ name: string; price?: number; unit?: string }> = org.orgServices || [];
  const allWork: Array<{ title: string; image: string }> = org.orgPortfolio || [];
  // Sample stock photos are shown as a gallery, not presented as past work.
  const photos = allWork.filter((item) => MARKET_PHOTO.test(item.image));
  const portfolio = allWork.filter((item) => !MARKET_PHOTO.test(item.image));
  const written: Array<{ rating: number; comment: string; authorName?: string; projectTitle?: string; createdAt: string }> = org.orgReviews || [];

  const hasContact = !!(website || org.organizationEmail || org.organizationPhoneNumber || socials.length);

  const flag = flagCode(org.flag) || flagCode(org.location);

  const facts = [
    { icon: Briefcase, label: tr('Category'), value: categories.map((c) => tr(c.name)).join(', ') },
    { icon: Users, label: tr('Team size'), value: org.organizationTeamSize > 0 ? plural(org.organizationTeamSize, msg('{n} person'), msg('{n} people')) : '' },
    { icon: Clock, label: tr('Response time'), value: org.isDemo && org.orgResponseTimeAvg > 0 ? plural(org.orgResponseTimeAvg, msg('Within {n} hour'), msg('Within {n} hours')) : '' },
    { icon: Calendar, label: tr('Founded'), value: org.establishmentYear ? String(org.establishmentYear) : '' },
    { icon: Building2, label: tr('Projects'), value: org.orgTotalProjects > 0 ? String(org.orgTotalProjects) : '' },
    { icon: Wallet, label: tr('Minimum project'), value: org.minProjectSize > 0 ? `${currency()}${org.minProjectSize.toLocaleString()}` : '' },
    { icon: MapPin, label: tr('Location'), value: place ? <span className="inline-flex items-center gap-1.5"><Flag code={flag} />{place}</span> : '' },
  ].filter((f) => f.value);

  const postRequest = () => router.push(loggedIn ? '/post-job' : '/login');

  const rate = async (rating: number) => {
    if (rating === myRating) return;
    const before = myRating;
    setMyRating(rating);
    try {
      await rateOrganization({ variables: { input: { orgId: providerId ?? '', rating } } });
      const key = ratingKey(providerId || '');
      if (key) localStorage.setItem(key, String(rating));
    } catch (err) {
      setMyRating(before);
      toastError(err as Error, tr('Could not save your rating.'));
    }
  };

  const saveReview = async () => {
    try {
      await rateOrganization({ variables: { input: { orgId: providerId ?? '', rating: myRating, comment: reviewText.trim() } } });
      showToast(tr('Your review is saved.'), 'success');
    } catch (err) {
      toastError(err as Error, tr('Could not save your review.'));
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] pb-20 pt-8 dark:bg-[#0f172a]">
      <ProviderProfileBreadcrumb categories={categories} name={name} onBrowseServices={onBrowseServices} photos={photos} org={org} picture={picture} headline={headline} place={place} reviews={reviews} average={average} about={about} services={services} priced={priced} portfolio={portfolio} written={written} skills={skills} industries={industries} price={price} postRequest={postRequest} facts={facts} hasContact={hasContact} website={website} socials={socials} myRating={myRating} setHovered={setHovered} saving={saving} rate={rate} hovered={hovered} reviewText={reviewText} setReviewText={setReviewText} saveReview={saveReview} />
    </div>
  );
};

export default ProviderProfile;
