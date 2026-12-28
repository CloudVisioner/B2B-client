import { ServiceRequestStatus, SortOrder } from '../../graphql/schema.generated';
import React, { useEffect } from 'react';
import { MenuButton } from './mobileMenu';
import { useGreeting } from './dashboardWidgets';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { GET_PROVIDER_ORGANIZATION, GET_QUOTES_BY_ORGANIZATION, GET_SERVICE_REQUESTS, GET_MY_PROFILE_SELF } from '../../../apollo/user/query';
import { getHeaders } from '../../../apollo/utils';
import { isLoggedIn, getJwtToken, decodeJWT } from '../../auth';
import { NotificationBell } from './NotificationBell';
import { tr } from '../../i18n';
import LanguageSwitch from '../common/LanguageSwitch';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

type ProviderHeaderProps = { title?: string };

function AvailableRequestsStat({ availableRequests, router }: Record<'availableRequests' | 'router', any>) {
  return (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-300 p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{tr('Available Requests')}</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white mb-3">{availableRequests.length}</p>
          <button
            onClick={() => router.push('/provider/jobs')}
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 group"
          >
            {tr('Browse Jobs')}
            <span translate="no" className="notranslate material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
          </button>
        </div>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/30 dark:to-indigo-800/30 flex items-center justify-center flex-shrink-0">
          <span translate="no" className="notranslate material-symbols-outlined text-indigo-600 dark:text-indigo-400 text-xl">description</span>
        </div>
      </div>
    </div>
  );
}

type ProviderHeaderTopBarProps = Record<'organization' | 'currentUser' | 'router', any>
  & { displayTitle: string; title: string | undefined; userImage: string | null; displayName: string; getInitials: (name: string) => string };

function ProviderHeaderTopBar({ displayTitle, organization, title, currentUser, router, userImage, displayName, getInitials }: ProviderHeaderTopBarProps) {
  return (
    <div className="h-20 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 sm:gap-6 flex-1 min-w-0">
        <MenuButton />
        <div className="min-w-0">
          <h1 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white truncate">
            {displayTitle}
          </h1>
          {organization && !title && (
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              {organization.organizationIndustry || tr('Provider Organization')}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 sm:gap-3">
        <LanguageSwitch />
        <NotificationBell userId={currentUser?._id} userRole={currentUser?.userRole} />
        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
        <button
          type="button"
          onClick={() => router.push('/provider/settings')}
          className="rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {userImage ? (
            <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100 shadow-lg ring-2 ring-indigo-500/20 transition-all hover:ring-indigo-500/40 dark:bg-slate-800">
              <img
                src={userImage}
                alt={displayName}
                className="block h-full w-full min-h-0 object-cover object-center"
                onError={(e) => {
                  const el = e.target as HTMLImageElement;
                  el.onerror = null;
                  el.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4F46E5&color=fff`;
                }}
              />
            </span>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg hover:from-indigo-600 hover:to-indigo-700 transition-all" style={{ display: 'flex' }}>
              {getInitials(displayName)}
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

type ProviderStatsCardsProps = Record<'availableRequests' | 'router' | 'myQuotes' | 'acceptedQuotes' | 'pendingQuotes' | 'activeOrders', any>;

function ProviderStatsCards({ availableRequests, router, myQuotes, acceptedQuotes, pendingQuotes, activeOrders }: ProviderStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Available Requests Stat */}
      <AvailableRequestsStat availableRequests={availableRequests} router={router} />

      {/* My Quotes Stat */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-300 p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{tr('My Quotes')}</p>
            <p className="text-4xl font-black text-slate-900 dark:text-white mb-3">{myQuotes.length}</p>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400">{tr('{count} Accepted', { count: acceptedQuotes.length })}</span>
              <span className="text-amber-600 dark:text-amber-400">{tr('{count} Pending', { count: pendingQuotes.length })}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/30 dark:to-emerald-800/30 flex items-center justify-center flex-shrink-0">
            <span translate="no" className="notranslate material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">request_quote</span>
          </div>
        </div>
      </div>

      {/* Active Orders Stat */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-300 p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{tr('Active Orders')}</p>
            <p className="text-4xl font-black text-slate-900 dark:text-white mb-3">{activeOrders.length}</p>
            <button
              onClick={() => router.push('/orders')}
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 group"
            >
              {tr('View Orders')}
              <span translate="no" className="notranslate material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
            </button>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 flex items-center justify-center flex-shrink-0">
            <span translate="no" className="notranslate material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">work</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function useProviderHeaderStats({ profileData, currentUser }: Record<'profileData' | 'currentUser', any>) {
  const rawUserImage = profileData?.getMyProfile?.userImage || currentUser?.userImage || (() => {
    const token = getJwtToken();
    if (token) {
      try {
        const claims = decodeJWT(token);
        return claims?.userImage || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  })();
  

  // Fetch provider organization data
  const { data: orgData } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-first',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const providerOrgId: string | undefined = orgData?.getProviderOrganization?._id;

  // Fetch quotes by organization
  const { data: quotesData } = useQuery(GET_QUOTES_BY_ORGANIZATION, {
    skip: !isLoggedIn() || !providerOrgId,
    fetchPolicy: 'cache-first',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    variables: { orgId: providerOrgId || '' },
  });

  // Fetch available service requests
  const { data: requestsData } = useQuery(GET_SERVICE_REQUESTS, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-first',
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    variables: {
      input: {
        page: 1,
        limit: 5,
        sort: 'createdAt',
        sortOrder: SortOrder.desc,
        search: {
          reqStatus: ServiceRequestStatus.OPEN,
        },
      },
    },
  });

  return { orgData, rawUserImage, requestsData, quotesData };
}

type ProviderTopBarSlotProps = Record<'organization' | 'currentUser' | 'router' | 'availableRequests' | 'myQuotes' | 'acceptedQuotes' | 'pendingQuotes' | 'activeOrders', any>
  & { displayTitle: string; title: string | undefined; userImage: string | null; displayName: string; getInitials: (name: string) => string; greeting: string; userName: string };

function ProviderTopBarSlot({ displayTitle, organization, title, currentUser, router, userImage, displayName, getInitials, greeting, userName, availableRequests, myQuotes, acceptedQuotes, pendingQuotes, activeOrders }: ProviderTopBarSlotProps) {
  return (
    <div className="relative z-10">
      {/* Top Bar */}
      <ProviderHeaderTopBar displayTitle={displayTitle} organization={organization} title={title} currentUser={currentUser} router={router} userImage={userImage} displayName={displayName} getInitials={getInitials} />

      {/* Greeting and Stats Section */}
      {!title && (
        <div className="px-6 lg:px-8 pb-6 border-t border-slate-200/60 dark:border-slate-800/60">
          <div className="pt-6 mb-6">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">
              {greeting}, {userName.split(' ')[0]} 👋
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 font-medium">
              {tr('It\'s time to grow your business. Welcome to the B2B Service Marketplace.')}
            </p>
          </div>

          {/* Stats Cards */}
          <ProviderStatsCards availableRequests={availableRequests} router={router} myQuotes={myQuotes} acceptedQuotes={acceptedQuotes} pendingQuotes={pendingQuotes} activeOrders={activeOrders} />
        </div>
      )}
    </div>
  );
}

function useProviderHeaderProfile({ currentUser }: { currentUser: any }) {
  useEffect(() => {
    if (!currentUser?._id && isLoggedIn()) {
      const token = getJwtToken();
      if (token) {
        try {
          const claims = decodeJWT(token);
          if (claims?._id || claims?.userId) {
            userVar({
              _id: claims._id || claims.userId,
              userNick: claims.userNick || '',
              userEmail: claims.userEmail || '',
              userImage: claims.userImage || '',
              userRole: claims.userRole || '',
              ...claims,
            });
          }
        } catch (e) {
          // Ignore
        }
      }
    }
  }, []);

  // Fetch user profile to get latest image on page load and after updates
  const { data: profileData } = useQuery(GET_MY_PROFILE_SELF, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  // Keep the global user (navbar avatar) in sync with the latest profile image
  const latestUserImage = profileData?.getMyProfile?.userImage;
  useEffect(() => {
    if (latestUserImage && userVar()?.userImage !== latestUserImage) {
      userVar({ ...userVar(), userImage: latestUserImage });
    }
  }, [latestUserImage]);

  return { profileData };
}

export const ProviderHeader: React.FC<ProviderHeaderProps> = ({ title }) => {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const userName = currentUser?.userNick || tr('Provider');
  const greeting = useGreeting();

  // Initialize userVar from JWT token on mount if not already set
  const { profileData } = useProviderHeaderProfile({ currentUser });

  // Note: Profile refetch is handled by refetchQueries in the mutation
  // This component will automatically update when the cache is invalidated

  // Use profile image if available, otherwise use currentUser image or token claims
  const { orgData, rawUserImage, requestsData, quotesData } = useProviderHeaderStats({ profileData, currentUser });

  const organization = orgData?.getProviderOrganization;
  // Who is logged in, as the sidebar shows it: the company. Own photo first, then the company logo, then initials.
  const displayName: string = organization?.organizationName || userName;
  const image = rawUserImage || organization?.organizationImage;
  const userImage = image ? getImageUrl(image) : null;
  const displayTitle = title || (organization
    ? `${organization.organizationName || userName}`
    : `Welcome, ${userName}`);

  const availableRequests = requestsData?.getServiceRequests?.list || [];
  const myQuotes = quotesData?.getQuotesByOrganization || [];
  const pendingQuotes = myQuotes.filter((q: any) => q.quoteStatus === 'PENDING');
  const acceptedQuotes = myQuotes.filter((q: any) => q.quoteStatus === 'ACCEPTED');
  const activeOrders = acceptedQuotes;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'PR';
  };

  return (
    <header className="relative bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Background Image */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <Image
          src="/images/dashboardNavbar.webp"
          alt={tr('Dashboard')}
          fill
          className="object-cover"
          priority
        />
      </div>
      {/* Gradient Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/60 to-white/80 dark:from-slate-900/80 dark:via-slate-900/60 dark:to-slate-900/80"></div>
      
      <ProviderTopBarSlot displayTitle={displayTitle} organization={organization} title={title} currentUser={currentUser} router={router} userImage={userImage} displayName={displayName} getInitials={getInitials} greeting={greeting} userName={userName} availableRequests={availableRequests} myQuotes={myQuotes} acceptedQuotes={acceptedQuotes} pendingQuotes={pendingQuotes} activeOrders={activeOrders} />
    </header>
  );
};
