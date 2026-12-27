import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { tr } from '../../i18n';

/** Mobile menu for the dashboard sidebars. The header button fires the event, the sidebar listens. No animation. */
export const TOGGLE_MENU_EVENT = 'dash-menu-toggle';

export function MenuButton() {
  return (
    <button
      type="button"
      aria-label={tr('Open menu')}
      onClick={() => window.dispatchEvent(new Event(TOGGLE_MENU_EVENT))}
      className="lg:hidden -ml-2 mr-2 h-10 w-10 shrink-0 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
    >
      <span translate="no" className="notranslate material-symbols-outlined">menu</span>
    </button>
  );
}

/** Returns the class for the <aside> and the backdrop element. Desktop: always visible. Mobile: hidden until the button is pressed. */
export function useMobileSidebar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener(TOGGLE_MENU_EVENT, toggle);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener(TOGGLE_MENU_EVENT, toggle);
      window.removeEventListener('keydown', esc);
    };
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [router.asPath]);
  const asideClass = open ? 'flex fixed inset-y-0 left-0 z-50 shadow-2xl' : 'hidden lg:flex';
  const backdrop = open ? (
    <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />
  ) : null;
  return { asideClass, backdrop };
}
