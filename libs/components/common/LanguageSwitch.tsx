import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { ChevronDown } from 'lucide-react';
import { LOCALE_COOKIE, Locale, tr } from '../../i18n';
import Flag from './Flag';

const CHOICES: Array<[Locale, string, string]> = [
  ['ko', '한국어', 'kr'],
  ['en', 'English', 'us'],
];

function LanguageToggleButton({ button, toggle, open, current }: Record<'button' | 'current', any> & { toggle: () => void; open: boolean }) {
  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`${tr('Language')}: ${current[1]}`}
      title={tr('Language')}
      className="inline-flex items-center gap-1 rounded-lg p-1 text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800"
    >
      <Flag code={current[2]} className="!h-[21px] !w-8" />
      <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
  );
}

function LanguageMenu({ open, menu, place, current, change }: Record<'menu' | 'current' | 'change', any> & { open: boolean; place: string }) {
  return (
    open && (
      <div
        ref={menu}
        role="menu"
        aria-label={tr('Language')}
        className={`absolute z-[120] w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900 ${place}`}
      >
        {CHOICES.map(([locale, label, flag]) => {
          const active = locale === current[0];
          return (
            <button
              key={locale}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              lang={locale}
              tabIndex={-1}
              onClick={() => change(locale)}
              className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
                active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Flag code={flag} className="!h-[27px] !w-10" />
              {label}
            </button>
          );
        })}
      </div>
    )
  );
}

function languageMenuKeys({ open, toggle, close, items }: { open: boolean; toggle: () => void; close: (refocus?: boolean) => void; items: any }) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        toggle();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // only the menu closes, not the drawer around it
      close(true);
    } else if (e.key === 'Tab') close();
    else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : at + (e.key === 'ArrowDown' ? 1 : -1);
      all[(next + all.length) % all.length]?.focus();
    }
  };

  return { onKeyDown };
}

/** A button with the current flag; its menu lists both languages. The choice is saved in a cookie for the next visit. */
export default function LanguageSwitch({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState('left-0 top-full mt-2');
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const current = CHOICES.find(([locale]) => locale === router.locale) || CHOICES[1];

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') || []);
  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  const toggle = () => {
    if (open) return close();
    // Open towards the side of the screen that has room.
    const box = button.current!.getBoundingClientRect();
    setPlace(`${box.left + 190 > window.innerWidth ? 'right-0' : 'left-0'} ${box.bottom + 130 > window.innerHeight ? 'bottom-full mb-2' : 'top-full mt-2'}`);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    items().find((item) => item.getAttribute('aria-checked') === 'true')?.focus();
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const { onKeyDown } = languageMenuKeys({ open, toggle, close, items });

  // A full page load: lists kept in component state were fetched in the old language (demo content).
  const change = (locale: Locale) => {
    close(true);
    if (locale === router.locale) return;
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    const path = router.asPath; // without the language prefix
    window.location.assign(locale === 'ko' ? `/ko${path === '/' ? '' : path}` : path);
  };

  return (
    <div ref={root} onKeyDown={onKeyDown} translate="no" className={`notranslate relative inline-flex ${className}`}>
      <LanguageToggleButton button={button} toggle={toggle} open={open} current={current} />
      <LanguageMenu open={open} menu={menu} place={place} current={current} change={change} />
    </div>
  );
}
