/** Wraps every page: language, theme, the Apollo connection and the site-wide widgets. */
import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { setLocale } from '../libs/i18n';
import { ApolloProvider } from '@apollo/client';
import { useApollo } from '../apollo/client';
import { ThemeProvider } from '../libs/contexts/ThemeContext';
import { ChatWidgets } from '../libs/components/chat/ChatWidgets';
import ChatbaseWidget from '../libs/components/chat/ChatbaseWidget';
import ToastHost from '../libs/components/common/ToastHost';
import DemoBanner from '../libs/components/common/DemoBanner';
import DemoEnded from '../libs/components/common/DemoEnded';
import { shouldShowMarketingNavbar } from '../libs/utils/shouldShowMarketingNavbar';
import '../styles/globals.css';
import '../scss/app.scss';
import { CssBaseline } from '@mui/material';

const Navbar = dynamic(() => import('../libs/components/layout/Navbar'), { ssr: false });

function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const showMarketingNav = shouldShowMarketingNavbar(router.pathname);

  return (
    <>
      {showMarketingNav ? <Navbar /> : null}
      {children}
    </>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  const apolloClient = useApollo(pageProps.initialApolloState);
  const { locale = 'en' } = useRouter();
  setLocale(locale); // before any child renders
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <ApolloProvider client={apolloClient}>
      <ThemeProvider>
        <CssBaseline />
        {/* A new language redraws every page, so no text keeps the old one. */}
        <AppShell key={locale}>
          <Component {...pageProps} />
        </AppShell>
        <ChatWidgets />
        <ChatbaseWidget />
        <ToastHost />
        <DemoBanner />
        <DemoEnded />
      </ThemeProvider>
    </ApolloProvider>
  );
}
