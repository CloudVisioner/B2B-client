import { ApolloClient, InMemoryCache, ApolloLink, split } from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { onError } from '@apollo/client/link/error';
import { createUploadLink } from 'apollo-upload-client';
import { getHeaders } from './utils';
import { getJwtToken, logOut } from '../libs/auth';
import { GRAPHQL_URL, GRAPHQL_WS_URL } from '@/config/urls';
import { stripLocale, localePath, getLocale } from '../libs/i18n';
import { errorReason } from '../libs/utils/errorReason';
import { koreanError } from '../libs/i18n/errors-ko';
import { localizeDemoData, restoreDemoData } from '../libs/i18n/demo-ko';
import { markDemoEnded } from '../libs/utils/demoEnded';
import { userVar } from './store';

let apolloClient: ApolloClient<any>;

// Suppress canonizeResults deprecation warning from Apollo Client 3.14.0
// This is an internal Apollo Client issue that will be fixed in future versions
// The warning comes from Apollo's internal cache.diff operations, not our code
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    // Check if this is the specific Apollo Client canonizeResults deprecation warning
    const firstArg = args[0];
    const isApolloCanonizeWarning = 
      (typeof firstArg === 'string' && 
       firstArg.includes('An error occurred!') && 
       firstArg.includes('cache.diff') && 
       firstArg.includes('canonizeResults')) ||
      (typeof firstArg === 'string' && 
       firstArg.includes('canonizeResults') && 
       firstArg.includes('Please remove this option'));
    
    // Only suppress the specific canonizeResults warning, allow all other errors
    if (isApolloCanonizeWarning) {
      return;
    }
    originalError.apply(console, args);
  };
}

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  // The demo sandbox expired: drop its token and offer a new demo instead of showing an error.
  if (typeof window !== 'undefined' && graphQLErrors?.some((e) => e.extensions?.errorCode === 'DEMO_ENDED') && getJwtToken()) {
    localStorage.removeItem('accessToken');
    userVar({});
    markDemoEnded();
  }

  if (graphQLErrors) {
    graphQLErrors.forEach((graphQLError) => {
      const { message, locations, path, extensions } = graphQLError;
      // The server rejected our login token (old, changed secret, user blocked). Log out and ask to log in again.
      // Wrong-role errors ("Allowed only for members with specific roles") are NOT handled here.
      // Suspended while logged in: log out and say why.
      // The login pages show their own message, so no redirect there.
      const onLoginPage = typeof window !== 'undefined' && /^\/(login|signup|admin\/login)/.test(stripLocale(window.location.pathname));
      if (typeof window !== 'undefined' && extensions?.errorCode === 'ACCOUNT_SUSPENDED' && getJwtToken() && !onLoginPage) {
        const admin = stripLocale(window.location.pathname).startsWith('/admin');
        void logOut().then(() => window.location.assign(localePath(`${admin ? '/admin' : ''}/login?reason=suspended`)));
        return;
      }
      if (
        typeof window !== 'undefined' &&
        getJwtToken() &&
        !onLoginPage &&
        ['TOKEN_INVALID', 'NOT_AUTHENTICATED'].includes(extensions?.errorCode as string)
      ) {
        void logOut().then(() => window.location.assign(localePath('/login?reason=session')));
        return;
      }
      // The page shows these to the user, so they are warnings, not crashes.
      console.warn(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      );
    });
  }

  const serverMessages = (graphQLErrors || []).map((e) => e.message); // before translation
  // Pages show error.message, so in Korean it is replaced by the text for the error code (after the checks above).
  if (getLocale() === 'ko') {
    graphQLErrors?.forEach((e: any) => {
      e.message = koreanError(e.extensions?.errorCode, e.extensions?.errorArgs);
    });
  }
  // Errors without their own sentence also say what the server refused, instead of only "try again".
  graphQLErrors?.forEach((e: any, i) => {
    const reason = errorReason(e.extensions?.errorCode, serverMessages[i]);
    if (reason) {
      e.reason = reason;
      if (!String(e.message).includes(reason.replace(/\.\.\.$/, ''))) e.message = `${e.message} (${reason})`;
    }
  });

  if (networkError) {
    console.warn(`[Network error]: ${networkError}`);
  }
});

const authLink = new ApolloLink((operation, forward) => {
  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      ...getHeaders(),
    },
  }));
  return forward(operation);
});

/** Queries whose answer fills the company edit forms: short demo words stay as stored there. */
const OWN_COMPANY_QUERIES = ['GetBuyerOrganization', 'GetProviderOrganization'];

/** In Korean, shows the invented demo content in Korean (see libs/i18n/demo-ko). */
const demoLink = new ApolloLink((operation, forward) => {
  const definition = getMainDefinition(operation.query);
  const isMutation = definition.kind === 'OperationDefinition' && definition.operation === 'mutation';
  if (isMutation) {
    if (getLocale() === 'ko') operation.variables = restoreDemoData(operation.variables);
    return forward(operation);
  }
  return forward(operation).map((result) =>
    getLocale() === 'ko' && result.data
      ? { ...result, data: localizeDemoData(result.data, !OWN_COMPANY_QUERIES.includes(operation.operationName)) }
      : result,
  );
});

const httpLink = createUploadLink({
  uri: GRAPHQL_URL,
  credentials: 'include',
});

const wsLink = typeof window !== 'undefined'
  ? new GraphQLWsLink(
      createClient({
        url: GRAPHQL_WS_URL,
        connectionParams: () => ({
          ...getHeaders(),
        }),
      })
    )
  : null;

const splitLink = typeof window !== 'undefined' && wsLink
  ? split(
      ({ query }) => {
        const definition = getMainDefinition(query);
        return (
          definition.kind === 'OperationDefinition' &&
          definition.operation === 'subscription'
        );
      },
      wsLink,
      httpLink
    )
  : httpLink;

/**
 * Backend sometimes returns `organizationImage` as `String` or `[String]`.
 * Apollo treats those as incompatible scalars unless we always persist one shape (string | null).
 * No `read` — avoids canonical vs raw mismatches that still trigger merge conflicts.
 */
function normalizeOrganizationImage(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (Array.isArray(value)) {
    const first = value[0];
    if (first == null || first === '') return null;
    return typeof first === 'string' ? first : String(first);
  }
  if (typeof value === 'string') return value;
  return null;
}

const organizationImageFieldPolicy = {
  merge(existing: unknown, incoming: unknown) {
    const next = normalizeOrganizationImage(incoming);
    if (next !== undefined) return next;
    const prev = normalizeOrganizationImage(existing);
    if (prev !== undefined) return prev;
    return existing as string | null | undefined;
  },
};

function createApolloClient() {
  return new ApolloClient({
    link: ApolloLink.from([errorLink, demoLink, authLink, splitLink]),
    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            /** Single embedded org per root field — replace whole result, no deep merge fights. */
            getBuyerOrganization: {
              merge(_existing, incoming) {
                return incoming;
              },
            },
            getProviderOrganization: {
              merge(_existing, incoming) {
                return incoming;
              },
            },
          },
        },
        /**
         * Same `_id` can appear under signup `userOrganization`, buyer query, provider query, etc.
         * Normalizing by `_id` merges those writes and triggers scalar conflicts on `organizationImage`.
         * Embed-only: each query path keeps its own org object.
         */
        Organization: {
          keyFields: false,
          fields: {
            organizationImage: organizationImageFieldPolicy,
            orgSkills: {
              read(existing) {
                if (!existing) return [];
                if (Array.isArray(existing)) return existing;
                if (typeof existing === 'string') return [existing];
                return [];
              },
              merge(existing, incoming) {
                if (!incoming) return [];
                if (Array.isArray(incoming)) return incoming;
                if (typeof incoming === 'string') return [incoming];
                return [];
              },
            },
            industries: {
              read(existing) {
                if (!existing) return [];
                if (Array.isArray(existing)) return existing;
                if (typeof existing === 'string') return [existing];
                return [];
              },
              merge(existing, incoming) {
                if (!incoming) return [];
                if (Array.isArray(incoming)) return incoming;
                if (typeof existing === 'string') return [incoming];
                return [];
              },
            },
          },
        },
        BuyerOrganization: {
          keyFields: false,
          fields: {
            organizationImage: organizationImageFieldPolicy,
          },
        },
      },
    }),
    defaultOptions: {
      watchQuery: {
        fetchPolicy: 'cache-and-network',
      },
      query: {
        fetchPolicy: 'network-only',
      },
    },
  });
}

export function initializeApollo(initialState = null) {
  const _apolloClient = apolloClient ?? createApolloClient();

  if (initialState) {
    _apolloClient.cache.restore(initialState);
  }

  if (typeof window === 'undefined') return _apolloClient;

  if (!apolloClient) apolloClient = _apolloClient;

  return _apolloClient;
}

export function useApollo(initialState: any) {
  return initializeApollo(initialState);
}
