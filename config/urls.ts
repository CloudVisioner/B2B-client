/**
 * One place for every backend URL used by the frontend.
 *
 * Canonical (new) names – use these in .env files:
 *   NEXT_PUBLIC_API_GRAPHQL_URL      e.g. http://localhost:4001/graphql
 *   NEXT_PUBLIC_API_WS               e.g. ws://localhost:4001/graphql   (GraphQL subscriptions)
 *   NEXT_PUBLIC_PUBLIC_CHAT_WS_URL   e.g. ws://localhost:4001           (plain chat websocket)
 *   NEXT_PUBLIC_IMAGE_BASE_URL       optional; defaults to the API host
 *
 * Old names are still read as fallbacks so nothing breaks.
 *
 * IMPORTANT: every NEXT_PUBLIC_ variable is written out in full below.
 * Next.js replaces them at build time and cannot read them dynamically in the browser.
 *
 * In a production build a missing API URL stops the build with a clear error.
 * The localhost fallbacks are used in development only.
 */

const isProduction = process.env.NODE_ENV === 'production';

const DEV_GRAPHQL_URL = 'http://localhost:4001/graphql';

const clean = (value: string | undefined): string => (value || '').trim();
const stripGraphql = (url: string): string => url.replace(/\/graphql\/?$/i, '').replace(/\/+$/, '');
const toWs = (url: string): string => url.replace(/^http:\/\//i, 'ws://').replace(/^https:\/\//i, 'wss://');

// ---- HTTP (GraphQL) -------------------------------------------------------
const graphqlFromEnv =
  clean(process.env.NEXT_PUBLIC_API_GRAPHQL_URL) ||
  clean(process.env.NEXT_PUBLIC_API_URL) ||
  clean(process.env.REACT_APP_API_GRAPHQL_URL);

if (!graphqlFromEnv && isProduction) {
  throw new Error(
    '[config/urls] NEXT_PUBLIC_API_GRAPHQL_URL is not set. ' +
      'Set it (for example https://api.example.com/graphql) before building for production.',
  );
}

/** Full GraphQL endpoint, e.g. http://localhost:4001/graphql */
export const GRAPHQL_URL: string = graphqlFromEnv || DEV_GRAPHQL_URL;

/** Backend base URL without /graphql, e.g. http://localhost:4001 */
export const API_BASE_URL: string = stripGraphql(GRAPHQL_URL);

// ---- Images ---------------------------------------------------------------
/** Where uploaded images are served from (defaults to the API host). */
export const IMAGE_BASE_URL: string = stripGraphql(clean(process.env.NEXT_PUBLIC_IMAGE_BASE_URL) || API_BASE_URL);

/** Turns a stored image path into a full URL. Full http(s), data: and blob: URLs are returned as is. */
export function getImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) return '';
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:') ||
    imagePath.startsWith('blob:')
  ) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${IMAGE_BASE_URL}/${cleanPath}`;
}

// ---- WebSockets -----------------------------------------------------------
/** GraphQL subscriptions websocket, e.g. ws://localhost:4001/graphql */
export const GRAPHQL_WS_URL: string =
  clean(process.env.NEXT_PUBLIC_API_WS) || clean(process.env.REACT_APP_API_WS) || toWs(GRAPHQL_URL);

/** Plain (non-GraphQL) chat websocket base, e.g. ws://localhost:4001 */
export const CHAT_WS_URL: string = stripGraphql(
  clean(process.env.NEXT_PUBLIC_PUBLIC_CHAT_WS_URL) ||
    clean(process.env.NEXT_PUBLIC_WS_URL) ||
    clean(process.env.NEXT_PUBLIC_API_WS) ||
    clean(process.env.REACT_APP_API_WS) ||
    toWs(API_BASE_URL),
);
