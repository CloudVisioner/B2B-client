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
  sassOptions: {
    includePaths: [path.join(__dirname, 'scss')],
  },
  images: {
    remotePatterns: [
      // Image host comes from the environment (same names as config/urls.ts).
      imageHostPattern(),
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
