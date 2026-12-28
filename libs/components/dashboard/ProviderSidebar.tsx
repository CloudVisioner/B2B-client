import React from 'react';
import { useMobileSidebar } from './mobileMenu';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { logOut, isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_PROVIDER_ORGANIZATION } from '../../../apollo/user/query';
import { tr, msg } from '../../i18n';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

const NAV_ITEMS = [
  { icon: 'dashboard', label: msg('Dashboard'), href: '/provider/dashboard' },
  { icon: 'work', label: msg('Find Jobs'), href: '/provider/jobs' },
  { icon: 'request_quote', label: msg('My Quotes'), href: '/provider/my-quotes' },
  { icon: 'assignment', label: msg('Orders'), href: '/orders' },
  { icon: 'notifications', label: msg('Notifications'), href: '/notifications' },
  { icon: 'corporate_fare', label: msg('Organizations'), href: '/provider/organizations' },
  { icon: 'settings', label: msg('Settings'), href: '/provider/settings' },
];

function ProviderSidebarNavigation({ router }: { router: any }) {
  return (
    <div className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const isActive = router.pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
              isActive
                ? 'bg-indigo-50 text-[var(--primary)] font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white font-medium'
            }`}
          >
            <span translate="no"
              className="notranslate material-symbols-outlined text-[22px]"
              style={isActive ? { fontVariationSettings: "'FILL' 1", color: 'var(--primary)' } : undefined}
            >
              {item.icon}
            </span>
            <span>{tr(item.label)}</span>
          </Link>
        );
      })}
    </div>
  );
}

function ProviderSidebarLogo({ imageUrl, organizationName }: { imageUrl: string | null; organizationName: any }) {
  return (
    <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
      <div className="flex min-w-0 items-center gap-3">
        {imageUrl ? (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 shadow-md ring-2 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <img
              alt={organizationName}
              className="block h-full w-full min-h-0 object-cover object-center"
              src={imageUrl}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.parentElement?.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          </span>
        ) : null}
        <div 
          className={`${imageUrl ? 'hidden' : 'flex'} items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white text-xl font-bold shadow-md ring-2 ring-slate-100 dark:ring-slate-700`}
        >
          {organizationName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || tr('OR')}
        </div>
        <div className="min-w-0 flex-1 flex flex-col">
          <span className="text-sm font-bold leading-snug text-slate-900 break-words dark:text-white">{organizationName}</span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{tr('Provider')}</span>
        </div>
      </div>
    </div>
  );
}

type ProviderSidebarProfileProps = Pick<ReturnType<typeof useMobileSidebar>, 'asideClass'>
  & Record<'router' | 'organizationName' | 'handleLogout', any>
  & { imageUrl: string | null };

function ProviderSidebarProfile({ asideClass, router, imageUrl, organizationName, handleLogout }: ProviderSidebarProfileProps) {
  return (
    <aside className={`${asideClass} w-64 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col h-full`}>
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <Link 
          href="/" 
          onClick={(e) => {
            e.preventDefault();
            router.push('/');
          }}
          translate="no"
          className="notranslate text-xl font-bold tracking-tight hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="text-[var(--primary)]">SME</span>
          <span className="text-slate-900 dark:text-white">Connect</span>
        </Link>
      </div>

      {/* Profile / Organization Logo */}
      <ProviderSidebarLogo imageUrl={imageUrl} organizationName={organizationName} />

      {/* Navigation */}
      <ProviderSidebarNavigation router={router} />

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">home</span>
          <span className="text-sm font-medium">{tr('Go to Home')}</span>
        </button>
        <Link
          href="/provider/help-support"
          className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">help</span>
          <span className="text-sm font-medium">{tr('Help & Support')}</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">logout</span>
          <span className="text-sm font-medium">{tr('Logout')}</span>
        </button>
      </div>
    </aside>
  );
}

export const ProviderSidebar: React.FC = () => {
  const { asideClass, backdrop } = useMobileSidebar();
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const userName = currentUser?.userNick || tr('User');

  // Fetch organization data to get the logo
  const { data: orgData } = useQuery(GET_PROVIDER_ORGANIZATION, {
    skip: !isLoggedIn(),
    fetchPolicy: 'cache-first',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const organization = orgData?.getProviderOrganization;
  const organizationImage = organization?.organizationImage;
  const organizationName = organization?.organizationName || userName;
  const imageUrl = organizationImage ? getImageUrl(organizationImage) : null;

  const handleLogout = async () => {
    await logOut();
    router.push('/');
  };

  return (
    <>
    {backdrop}
    <ProviderSidebarProfile asideClass={asideClass} router={router} imageUrl={imageUrl} organizationName={organizationName} handleLogout={handleLogout} />
    </>
  );
};
