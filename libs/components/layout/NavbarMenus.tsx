/** The link rows and menus of the public navigation bar. */
import React from 'react';
import Link from 'next/link';
import { Sun, Moon, Menu, X, MessageCircle } from 'lucide-react';
import { motion, LayoutGroup } from 'framer-motion';
import { isAdminPortalRole } from '../../auth';
import { useTheme } from '../../contexts/ThemeContext';
import { tr, msg } from '../../i18n';
import LanguageSwitch from '../common/LanguageSwitch';

const NAV_LINKS = [
  { href: '/', label: msg('Home') },
  { href: '/marketplace', label: msg('Marketplace') },
  { href: '/about', label: msg('About Us') },
  { href: '/articles', label: msg('Articles') },
  { href: '/customer-support', label: msg('Support') },
] as const;

/** Single active nav item from current pathname (Pages Router). */
export function isNavLinkActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  if (href === '/about') {
    return pathname === '/about' || pathname.startsWith('/about/');
  }
  if (href === '/articles') {
    return pathname === '/articles' || pathname.startsWith('/articles/');
  }
  if (href === '/marketplace') {
    return pathname === '/marketplace' || pathname.startsWith('/marketplace/');
  }
  if (href === '/customer-support') {
    return pathname === '/customer-support';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavbarAdmin({ mounted, loggedIn, getDashboardPath, currentUser }: { mounted: true; loggedIn: boolean; getDashboardPath: () => string; currentUser: any }) {
  return (
    mounted && loggedIn ? (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Link
          href={getDashboardPath()}
          className="relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 sm:px-6 py-3 text-base font-semibold text-white max-sm:px-3 max-sm:text-sm shadow-lg shadow-indigo-500/25 ring-1 ring-inset ring-white/25 transition hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 hover:shadow-indigo-500/35"
        >
          {isAdminPortalRole(currentUser?.userRole) ? tr('Admin') : tr('Dashboard')}
        </Link>
      </motion.div>
    ) : (
      <>
        <Link
          href="/signup"
          className="hidden max-w-[7rem] text-center text-base font-semibold leading-tight tracking-tight text-slate-700 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white sm:block"
        >
          {tr('Sign up')}
        </Link>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Link
            href="/login"
            className="relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 whitespace-nowrap px-4 sm:px-6 py-3 text-base font-semibold text-white max-sm:px-3 max-sm:text-sm shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)] ring-1 ring-inset ring-white/20 transition hover:from-indigo-500 hover:via-indigo-500 hover:to-violet-500"
          >
            {tr('Login')}
          </Link>
        </motion.div>
      </>
    )
  );
}

type NavbarAdminPanelProps = { mounted: true; loggedIn: boolean; getDashboardPath: () => string; setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>; currentUser: any };

function NavbarAdminPanel({ mounted, loggedIn, getDashboardPath, setMobileMenuOpen, currentUser }: NavbarAdminPanelProps) {
  return (
    <div className="mt-8 space-y-3 border-t border-black/[0.06] pt-8 dark:border-white/[0.06]">
      {mounted && loggedIn ? (
        <Link
          href={getDashboardPath()}
          onClick={() => setMobileMenuOpen(false)}
          className="block w-full rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 py-3.5 text-center text-base font-semibold text-white shadow-lg shadow-indigo-500/25 ring-1 ring-inset ring-white/25"
        >
          {isAdminPortalRole(currentUser?.userRole) ? tr('Admin panel') : tr('Go to Dashboard')}
        </Link>
      ) : (
        <>
          <Link
            href="/signup"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full rounded-xl py-3.5 text-center text-base font-semibold text-slate-700 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            {tr('Sign up')}
          </Link>
          <Link
            href="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 py-3.5 text-center text-base font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)] ring-1 ring-inset ring-white/20"
          >
            {tr('Login')}
          </Link>
        </>
      )}
    </div>
  );
}

export function NavbarDesktopLinks({ pathname }: { pathname: string }) {
  return (
    <div className="hidden min-w-0 flex-1 justify-center min-[1200px]:flex">
      <LayoutGroup id="main-nav">
        <div className="flex min-w-0 items-center">
          {NAV_LINKS.map((link, index) => {
            const isActive = isNavLinkActive(link.href, pathname);
            return (
              <React.Fragment key={link.href}>
                {/* A gap that gives way first when a translator makes the words longer */}
                {index > 0 && <span aria-hidden className="w-5 min-w-3 shrink-[1000] xl:w-10" />}
                <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.18 }}>
                  <Link
                    href={link.href}
                    className={`relative block rounded-xl px-1 py-2.5 text-center text-[15px] font-medium leading-tight tracking-tight transition-colors lg:py-3 lg:text-base ${
                      isActive
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <span className="relative z-10">{tr(link.label)}</span>
                    {isActive ? (
                      <motion.span
                        layoutId="navbar-active-underline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-slate-900 dark:bg-white lg:bottom-0.5"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                  </Link>
                </motion.div>
              </React.Fragment>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

type NavbarMobileMenuProps = { setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>; pathname: string; mounted: true; loggedIn: boolean; getDashboardPath: () => string; currentUser: any };

export function NavbarMobileMenu({ setMobileMenuOpen, pathname, mounted, loggedIn, getDashboardPath, currentUser }: NavbarMobileMenuProps) {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 32, stiffness: 320 }}
      className="fixed bottom-0 right-0 top-0 z-[100] w-[min(20rem,100vw)] overflow-y-auto border-l border-black/[0.06] bg-white/95 backdrop-blur-[12px] dark:border-white/[0.06] dark:bg-slate-950/95 min-[1200px]:hidden"
    >
      <div className="p-6">
        <div className="mb-8 flex items-center justify-between">
          <div translate="no" className="notranslate text-xl font-extrabold tracking-tight">
            <span className="text-indigo-600 dark:text-indigo-400">SME</span>
            <span className="text-slate-900 dark:text-white">Connect</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-xl p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-6 w-6 text-slate-700 dark:text-slate-300" />
          </button>
        </div>

        <LanguageSwitch className="mb-6 px-4" />

        <nav className="space-y-3" aria-label={tr('Mobile')}>
          {NAV_LINKS.map((item) => {
            const isActive = isNavLinkActive(item.href, pathname);
            return (
              <motion.div key={item.href} whileHover={{ x: 4 }} transition={{ duration: 0.18 }}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-4 py-3.5 text-base font-semibold tracking-tight transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900'
                  }`}
                >
                  {tr(item.label)}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <NavbarAdminPanel mounted={mounted} loggedIn={loggedIn} getDashboardPath={getDashboardPath} setMobileMenuOpen={setMobileMenuOpen} currentUser={currentUser} />
      </div>
    </motion.div>
  );
}

type NavbarUserActionsProps = Pick<ReturnType<typeof useTheme>, 'toggleTheme' | 'theme'>
  & { mounted: true; loggedIn: boolean; getDashboardPath: () => string; setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>; mobileMenuOpen: boolean; currentUser: any };

export function NavbarUserActions({ toggleTheme, theme, mounted, loggedIn, getDashboardPath, currentUser, setMobileMenuOpen, mobileMenuOpen }: NavbarUserActionsProps) {
  return (
    <div className="flex flex-shrink-0 items-center gap-1 sm:gap-4 lg:gap-5">
      <LanguageSwitch className="!hidden min-[1200px]:!inline-flex" />
      <motion.button
        type="button"
        onClick={() => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('smeconnect-open-chat'));
          }
        }}
        className="hidden items-center justify-center rounded-xl bg-slate-900/90 p-3 text-white shadow-sm ring-1 ring-slate-900/10 transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:ring-white/20 dark:hover:bg-slate-100 min-[1200px]:flex"
        aria-label={tr('Open messages')}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        <MessageCircle className="h-5 w-5 lg:h-6 lg:w-6" strokeWidth={2} />
      </motion.button>

      <motion.button
        type="button"
        onClick={toggleTheme}
        className="relative flex items-center justify-center overflow-hidden rounded-xl p-3 max-sm:p-2 transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
        aria-label={tr('Toggle dark mode')}
        suppressHydrationWarning
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
      >
        {theme === 'dark' ? (
          <Sun className="relative z-10 h-5 w-5 text-amber-500 lg:h-6 lg:w-6" strokeWidth={2} />
        ) : (
          <Moon className="relative z-10 h-5 w-5 text-slate-500 lg:h-6 lg:w-6" strokeWidth={2} />
        )}
      </motion.button>

      <NavbarAdmin mounted={mounted} loggedIn={loggedIn} getDashboardPath={getDashboardPath} currentUser={currentUser} />

      <motion.button
        type="button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="rounded-xl p-2.5 max-sm:p-2 transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/80 min-[1200px]:hidden"
        aria-label={tr('Toggle menu')}
        aria-expanded={mobileMenuOpen}
        whileTap={{ scale: 0.96 }}
      >
        {mobileMenuOpen ? (
          <X className="h-6 w-6 text-slate-700 dark:text-slate-300" />
        ) : (
          <Menu className="h-6 w-6 text-slate-700 dark:text-slate-300" />
        )}
      </motion.button>
    </div>
  );
}
