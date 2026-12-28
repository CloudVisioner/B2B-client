import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { isLoggedIn, normalizeRole, isAdminPortalRole } from '../../auth';
import { useTheme } from '../../contexts/ThemeContext';
import { tr } from '../../i18n';
import { NavbarMobileMenu, NavbarDesktopLinks, NavbarUserActions } from '@/libs/components/layout/NavbarMenus';

function useNavbarState() {
  const router = useRouter();
  const pathname = router.pathname;
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLoggedIn(isLoggedIn());
  }, []);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, [currentUser?._id, currentUser?.accessToken, router.asPath]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getDashboardPath = (): string => {
    const role = normalizeRole(currentUser?.userRole);
    if (!loggedIn || !role) return '/dashboard';
    if (isAdminPortalRole(role)) return '/admin';
    if (role === 'PROVIDER') return '/provider/dashboard';
    return '/dashboard';
  };

  const shellClass =
    'fixed top-0 left-0 right-0 z-[100] transition-[height,background-color] duration-300 backdrop-blur-[12px] border-b border-black/[0.05] dark:border-white/[0.06]';

  return { mounted, shellClass, isScrolled, pathname, loggedIn, getDashboardPath, currentUser, setMobileMenuOpen, mobileMenuOpen };
}

type NavbarMobileMenuSlotProps = Pick<ReturnType<typeof useNavbarState>, 'mobileMenuOpen' | 'setMobileMenuOpen' | 'pathname' | 'loggedIn' | 'getDashboardPath' | 'currentUser'>
  & { mounted: true };

function NavbarMobileMenuSlot({ mobileMenuOpen, setMobileMenuOpen, pathname, mounted, loggedIn, getDashboardPath, currentUser }: NavbarMobileMenuSlotProps) {
  return (
    mobileMenuOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[99] bg-black/20 backdrop-blur-sm min-[1200px]:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
        <NavbarMobileMenu setMobileMenuOpen={setMobileMenuOpen} pathname={pathname} mounted={mounted} loggedIn={loggedIn} getDashboardPath={getDashboardPath} currentUser={currentUser} />
      </>
    )
  );
}

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { mounted, shellClass, isScrolled, pathname, loggedIn, getDashboardPath, currentUser, setMobileMenuOpen, mobileMenuOpen } = useNavbarState();

  if (!mounted) {
    return (
      <nav
        className={`${shellClass} h-[5.25rem] bg-white/80 dark:bg-slate-950/75`}
        aria-label={tr('Main')}
      >
        <div className="mx-auto flex h-full max-w-[min(1400px,calc(100%-2rem))] items-center justify-between px-6 lg:px-12">
          <Link href="/" translate="no" className="notranslate text-2xl font-extrabold tracking-tight">
            <span className="text-indigo-600 dark:text-indigo-400">SME</span>
            <span className="text-slate-900 dark:text-white">Connect</span>
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`${shellClass} ${
          isScrolled
            ? 'h-[4.25rem] bg-white/85 dark:bg-slate-950/88 shadow-[0_1px_0_rgba(0,0,0,0.04)] dark:shadow-[0_1px_0_rgba(255,255,255,0.04)]'
            : 'h-[5.25rem] bg-white/75 dark:bg-slate-950/70'
        }`}
        aria-label={tr('Main')}
      >
        <div className="mx-auto flex h-full max-w-[min(1400px,calc(100%-2rem))] items-center justify-between gap-3 px-6 max-sm:gap-1.5 max-sm:px-2 lg:px-12 min-[1200px]:max-xl:px-6">
          <motion.div
            className="flex-shrink-0"
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          >
            <Link href="/" translate="no" className="notranslate text-2xl font-extrabold tracking-tight max-sm:text-xl lg:text-[1.75rem]">
              <span className="text-indigo-600 dark:text-indigo-400">SME</span>
              <span className="text-slate-900 dark:text-white">Connect</span>
            </Link>
          </motion.div>

          <NavbarDesktopLinks pathname={pathname} />

          <NavbarUserActions toggleTheme={toggleTheme} theme={theme} mounted={mounted} loggedIn={loggedIn} getDashboardPath={getDashboardPath} currentUser={currentUser} setMobileMenuOpen={setMobileMenuOpen} mobileMenuOpen={mobileMenuOpen} />
        </div>
      </motion.nav>

      <AnimatePresence>
        <NavbarMobileMenuSlot mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} pathname={pathname} mounted={mounted} loggedIn={loggedIn} getDashboardPath={getDashboardPath} currentUser={currentUser} />
      </AnimatePresence>
    </>
  );
};

export default Navbar;
