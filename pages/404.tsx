import Head from 'next/head';
import Link from 'next/link';
import { tr } from '../libs/i18n';
import LanguageSwitch from '../libs/components/common/LanguageSwitch';

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>{tr('Page not found')}</title>
      </Head>
      <main className="relative flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <LanguageSwitch className="!absolute right-4 top-4" />
        <p className="text-6xl font-black text-indigo-600 dark:text-indigo-300">404</p>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">{tr('Page not found')}</h1>
        <p className="text-slate-500 dark:text-slate-400">{tr('The page may have moved, or the address is wrong.')}</p>
        <Link href="/" className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
          {tr('Back to home')}
        </Link>
      </main>
    </>
  );
}
