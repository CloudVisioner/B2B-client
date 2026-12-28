import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { logOut } from '../../auth';
import { tr, msg } from '../../i18n';

const NAV_ITEMS = [
  { icon: 'dashboard', label: msg('Dashboard'), href: '/admin' },
  { icon: 'people', label: msg('Users'), href: '/admin/users' },
  { icon: 'corporate_fare', label: msg('Organizations'), href: '/admin/organizations' },
  { icon: 'description', label: msg('Service Requests'), href: '/admin/service-requests' },
  { icon: 'request_quote', label: msg('Quotes'), href: '/admin/quotes' },
  { icon: 'assignment', label: msg('Orders'), href: '/admin/orders' },
  { icon: 'reviews', label: msg('Reviews'), href: '/admin/reviews' },
  { icon: 'article', label: msg('Articles'), href: '/admin/articles' },
  { icon: 'support_agent', label: msg('Customer Support'), href: '/admin/customer-support' },
  { icon: 'history', label: msg('Activity Log'), href: '/admin/activity' },
];

function AdminNavItems({ router }: { router: any }) {
  return (
    NAV_ITEMS.map((item) => {
      // `/admin` must not match every `/admin/*` route — only exact match for Dashboard
      const isActive =
        item.href === '/admin'
          ? router.pathname === '/admin'
          : router.pathname === item.href || router.pathname.startsWith(`${item.href}/`);
      return (
        <Link
          key={item.href}
          href={item.href}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
            isActive
              ? 'bg-indigo-50 text-indigo-600 font-semibold'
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
    })
  );
}

export const AdminSidebar: React.FC = () => {
  const router = useRouter();
  // Phones: the menu is closed until asked for, so the page gets the full width.
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [router.pathname]);

  const handleLogout = async () => {
    await logOut();
    router.push('/admin/login');
  };

  return (
    <>
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-label={tr('Menu')}
      aria-expanded={open}
      className="fixed left-3 top-3 z-40 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm md:hidden"
    >
      <span translate="no" className="notranslate material-symbols-outlined">{open ? 'close' : 'menu'}</span>
    </button>
    {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
    <aside className={`${open ? 'fixed inset-y-0 left-0 z-30 flex pt-0' : 'hidden'} w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white shadow-sm md:static md:flex md:h-full`}>
      {/* Brand */}
      <div className="h-16 flex items-center pl-16 pr-6 md:pl-6 border-b border-slate-200 flex-shrink-0">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-white text-lg">admin_panel_settings</span>
          </div>
          <span className="text-lg font-bold tracking-tight">
            <span className="text-indigo-600">{tr('Admin')}</span>
            <span className="text-slate-900">{tr('Panel')}</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        <AdminNavItems router={router} />
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all rounded-lg text-sm font-medium"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-[22px]">logout</span>
          <span>{tr('Logout')}</span>
        </button>
      </div>
    </aside>
    </>
  );
};
