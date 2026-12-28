import React from 'react';
import Link from 'next/link';
import { tr, msg } from '../../i18n';

/** Matches `CATEGORIES` in Marketplace — keep ids in sync for `/marketplace?category=` deep links. */
const MARKETPLACE_FOOTER_CATEGORIES = [
  { id: 'it-software', name: 'IT & Software' },
  { id: 'business', name: msg('Business Services') },
  { id: 'marketing-sales', name: msg('Marketing & Sales') },
  { id: 'design-creative', name: msg('Design & Creative') },
] as const;

const Footer: React.FC = () => {
  return (
    <footer
      className="border-t border-black/5 bg-transparent pb-10 pt-20 transition-colors dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 grid grid-cols-1 gap-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="mb-5 flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight">
                <span className="text-indigo-600 dark:text-indigo-400">SME</span>
                <span className="text-slate-900 dark:text-white">Connect</span>
              </span>
            </div>
            <p className="max-w-sm text-base font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              {tr('A marketplace where companies post jobs, providers send quotes, and orders are tracked to completion.')}
            </p>
          </div>

          {/* Marketplace — same categories as app marketplace */}
          <div className="lg:col-span-2">
            <h4 className="mb-5 text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">
              {tr('Marketplace')}
            </h4>
            <ul className="space-y-3.5">
              {MARKETPLACE_FOOTER_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={{ pathname: '/marketplace', query: { category: cat.id } }}
                    className="text-base font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                  >
                    {tr(cat.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">
              {tr('Company')}
            </h4>
            <ul className="space-y-3.5">
              <li>
                <Link
                  href="/about"
                  className="text-base font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                >
                  {tr('About Us')}
                </Link>
              </li>
              <li>
                <Link
                  href="/articles"
                  className="text-base font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                >
                  {tr('Articles')}
                </Link>
              </li>
              <li>
                <Link
                  href="/customer-support"
                  className="text-base font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                >
                  {tr('Support')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-6 border-t border-slate-200 pt-8 dark:border-slate-800 md:flex-row">
          <p className="text-center text-sm font-medium text-slate-400 dark:text-slate-500 md:text-left">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
          <p className="text-center text-xs font-medium text-slate-400 dark:text-slate-500">
            {tr('Demo data: sample companies, people and reviews are invented.')}{' '}
            <a href="https://pixabay.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-600">{tr('Photos from Pixabay')}</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
