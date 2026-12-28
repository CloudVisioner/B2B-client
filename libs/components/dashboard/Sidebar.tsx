import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { logOut, isLoggedIn, getTokenRole } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { GET_BUYER_ORGANIZATION } from '../../../apollo/user/query';
import { useMobileSidebar } from './mobileMenu';
import { tr, msg } from '../../i18n';
import { getApiImageUrl as getImageUrl } from '@/libs/utils/apiImageUrl';

const NAV_ITEMS = [
  { icon: 'dashboard', label: msg('Dashboard'), href: '/dashboard' },
  { icon: 'corporate_fare', label: msg('Organizations'), href: '/organizations' },
  { icon: 'description', label: msg('My Service Requests'), href: '/service-requests' },
  { icon: 'assignment', label: msg('Orders'), href: '/orders' },
  { icon: 'notifications', label: msg('Notifications'), href: '/notifications' },
  { icon: 'settings', label: msg('Settings'), href: '/settings' },
];

function SidebarNavigation({ router }: { router: any }) {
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
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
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

function BuyerSidebarLogo({ imageUrl, organizationName }: { imageUrl: string | null; organizationName: any }) {
  return (
    <div className="px-6 py-5 border-b border-slate-100">
      <div className="flex min-w-0 items-center gap-3">
        {imageUrl ? (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 shadow-md ring-2 ring-slate-100">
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
          className={`${imageUrl ? 'hidden' : 'flex'} items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white text-xl font-bold shadow-md ring-2 ring-slate-100`}
        >
          {organizationName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || tr('OR')}
        </div>
        <div className="min-w-0 flex-1 flex flex-col">
          <span className="text-sm font-bold leading-snug text-slate-900 break-words">{organizationName}</span>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{tr('Buyer')}</span>
        </div>
      </div>
    </div>
  );
}

type BuyerSidebarProfileProps = Pick<ReturnType<typeof useMobileSidebar>, 'asideClass'>
  & Record<'router' | 'organizationName' | 'handleLogout', any>
  & { imageUrl: string | null };

function BuyerSidebarProfile({ asideClass, router, imageUrl, organizationName, handleLogout }: BuyerSidebarProfileProps) {
  return (
    <aside className={`${asideClass} w-64 flex-shrink-0 bg-white border-r border-slate-200 flex-col h-full`}>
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
      <BuyerSidebarLogo imageUrl={imageUrl} organizationName={organizationName} />

      {/* Navigation */}
      <SidebarNavigation router={router} />

      {/* Footer */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all rounded-lg text-sm font-medium text-left"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">home</span>
          <span>{tr('Go to Home')}</span>
        </button>
        <Link
          href="/help-support"
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all rounded-lg text-sm font-medium"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">help</span>
          <span>{tr('Help & Support')}</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all rounded-lg text-sm font-medium"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">logout</span>
          <span>{tr('Logout')}</span>
        </button>
      </div>
    </aside>
  );
}

export const Sidebar: React.FC = () => {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const { asideClass, backdrop } = useMobileSidebar();
  const userName = currentUser?.userNick || tr('User');

  // Fetch organization data to get the logo
  const { data: orgData } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn() || getTokenRole() !== 'BUYER',
    fetchPolicy: 'cache-first',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const organization = orgData?.getBuyerOrganization;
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
    <BuyerSidebarProfile asideClass={asideClass} router={router} imageUrl={imageUrl} organizationName={organizationName} handleLogout={handleLogout} />
    </>
  );
};
