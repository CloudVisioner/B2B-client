const path = require('path');

/** @type {import('next').NextConfig} */
/** Allowed image host for uploads, read from the same env variables as config/urls.ts. */
function imageHostPattern() {
  const raw =
    process.env.NEXT_PUBLIC_IMAGE_BASE_URL ||
    process.env.NEXT_PUBLIC_API_GRAPHQL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.REACT_APP_API_GRAPHQL_URL ||
    (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4001/graphql');
  if (!raw) {
    throw new Error('[next.config] NEXT_PUBLIC_API_GRAPHQL_URL (or NEXT_PUBLIC_IMAGE_BASE_URL) is not set.');
  }
  const url = new URL(raw);
  const pattern = {
    protocol: url.protocol.replace(':', ''),
    hostname: url.hostname,
    pathname: '/**',
  };
  if (url.port) pattern.port = url.port;
  return pattern;
}

const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Korean under /ko, English addresses unchanged. Detection is in middleware.ts (cookie, then browser language).
  i18n: { locales: ['en', 'ko'], defaultLocale: 'en', localeDetection: false },
  // Old mock pages were removed. Their addresses go to the provider dashboard.
  async redirects() {
    return [
      { source: '/provider/projects', destination: '/provider/dashboard', permanent: false },
      { source: '/provider/projects/:path*', destination: '/provider/dashboard', permanent: false },
      { source: '/provider/billing', destination: '/provider/dashboard', permanent: false },
      // About Us moved from /results (the old case-study pages) to /about.
      { source: '/results', destination: '/about', permanent: false },
      { source: '/results/:slug', destination: '/about', permanent: false },
    ];
  },
  sassOptions: {
    includePaths: [path.join(__dirname, 'scss')],
    // The old scss uses @import. Hide that one deprecation warning until the styles are moved to @use.
    silenceDeprecations: ['import'],
  },
  images: {
    remotePatterns: [
      // Our own API host (old /uploads images), read from the environment (same names as config/urls.ts).
      imageHostPattern(),
      // Uploaded images (Cloudinary) and the fallback avatar. No other hosts are allowed.
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
      { protocol: 'https', hostname: 'ui-avatars.com', pathname: '/**' },
    ],
  },
}

module.exports = nextConfig
