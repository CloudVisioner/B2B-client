import decode from 'jwt-decode';
import { userVar } from '../../apollo/store';
import { User } from '../../apollo/store';
import { initializeApollo } from '../../apollo/client';
import { LOGIN, GOOGLE_LOGIN, SIGNUP } from '../../apollo/user/mutation';
import { ADMIN_LOGIN, ADMIN_SIGNUP } from '../../apollo/admin/query';
import { tr } from '../i18n';
import { clearDemoEnded } from '../utils/demoEnded';

export function decodeJWT<T = any>(token: string): T | null {
  try {
    return decode(token) as T;
  } catch (error) {
    console.error(tr('Error decoding JWT:'), error);
    return null;
  }
}

export function normalizeRole(role: string | undefined | null): string {
  if (!role) return '';
  return role.toUpperCase().trim();
}

export function isValidRole(role: string): boolean {
  const normalized = normalizeRole(role);
  return (
    normalized === 'BUYER' ||
    normalized === 'PROVIDER' ||
    normalized === 'ADMIN' ||
    normalized === 'SUPER_ADMIN'
  );
}

/** Admin UI (Nestar API): `ADMIN` or bootstrap `SUPER_ADMIN`. */
export function isAdminPortalRole(role: string | undefined | null): boolean {
  const r = normalizeRole(role);
  return r === 'ADMIN' || r === 'SUPER_ADMIN' || r === 'CONTENT_ADMIN';
}

function applyAdminAuthPayload(loginData: {
  token: string;
  user: {
    _id?: string;
    userNick?: string;
    userEmail?: string;
    role?: string;
    status?: string;
  };
}): void {
  const u = loginData.user;
  updateStorage({ jwtToken: loginData.token });
  // Hydrate from JWT first (many APIs put role only in the token).
  updateUserInfo(loginData.token);
  const current = userVar();
  const roleFromMutation = normalizeRole(u?.role);
  const roleFromState = normalizeRole(current.userRole);
  userVar({
    ...current,
    _id: u._id ?? current._id,
    userNick: u.userNick ?? current.userNick,
    userEmail: u.userEmail ?? current.userEmail,
    userRole: roleFromMutation || roleFromState || 'ADMIN',
    userStatus: u.status ?? current.userStatus,
    accessToken: loginData.token,
  });
}

export function updateUserInfo(token: string): void {
  const claims = decodeJWT<Record<string, unknown>>(token);
  if (!claims) return;

  const rawRole = claims.userRole ?? claims.role;
  const userRole =
    typeof rawRole === 'string'
      ? normalizeRole(rawRole)
      : typeof claims.userRole === 'string'
        ? normalizeRole(claims.userRole)
        : '';

  userVar({
    ...claims,
    _id: (claims._id || claims.userId) as string | undefined,
    userNick: claims.userNick as string | undefined,
    userEmail: claims.userEmail as string | undefined,
    userRole: userRole || undefined,
    userStatus: claims.userStatus as string | undefined,
    userAuthType: claims.userAuthType as string | undefined,
    userPhone: claims.userPhone as string | undefined,
    userImage: claims.userImage as string | undefined,
    userOrganizationId: claims.userOrganizationId as string | undefined,
    userDescription: claims.userDescription as string | undefined,
    userLanguages: claims.userLanguages as string[] | undefined,
    accessToken: token,
  });
}

export function getJwtToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

function updateStorage({ jwtToken }: { jwtToken: string }): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('accessToken', jwtToken);
    clearDemoEnded();
  }
}

/** What to tell someone whose login failed. Decided by the server's error code, never by its wording. */
function loginError(err: any): Error {
  const code = err?.graphQLErrors?.[0]?.extensions?.errorCode;
  if (code === 'ACCOUNT_SUSPENDED') return new Error(tr('Your account is suspended. Contact support.'));
  if (code === 'ADMIN_REQUIRED') return new Error(tr('Access denied. This account is not an administrator.'));
  if (err?.networkError && !err?.graphQLErrors?.length) {
    return new Error(tr('We could not reach the server. Please check your connection and try again.'));
  }
  // Wrong name and wrong password get the same words on purpose.
  return new Error(tr('Login failed. Please check your credentials.'));
}

/** Admin portal login: `userEmail` and `password`. Throws an Error whose message is ready to show in the form. */
export async function adminLogInWithEmail(
  userEmail: string,
  password: string,
): Promise<void> {
  const apolloClient = await initializeApollo();

  let loginData: any;
  try {
    const result = await apolloClient.mutate({
      mutation: ADMIN_LOGIN,
      variables: { input: { userEmail: userEmail.trim().toLowerCase(), password } },
      fetchPolicy: 'network-only',
    });
    loginData = result?.data?.adminLogin;
  } catch (err) {
    console.warn('admin login err', err);
    throw loginError(err);
  }
  if (!loginData?.token) throw loginError(null);
  applyAdminAuthPayload(loginData);
}

/**
 * Bootstrap `adminSignup` — Nestar `AdminSignupInput`: `userNick`, `userEmail`, `password`.
 * API only allows first SUPER_ADMIN when none exists.
 */
export async function adminSignUp(input: {
  userNick: string;
  email: string;
  password: string;
}): Promise<void> {
  const apolloClient = await initializeApollo();

  try {
    const result = await apolloClient.mutate({
      mutation: ADMIN_SIGNUP,
      variables: {
        input: {
          userNick: input.userNick.trim(),
          userEmail: input.email.trim().toLowerCase(),
          password: input.password,
        },
      },
      fetchPolicy: 'network-only',
    });

    const data = result?.data?.adminSignup;
    if (!data?.token) {
      throw new Error(tr('No access token received'));
    }
    applyAdminAuthPayload(data);
  } catch (err: any) {
    const message =
      err?.graphQLErrors?.[0]?.message || err?.message || tr('Admin signup failed');
    throw new Error(message);
  }
}

/** Buyer and provider login. Throws an Error whose message is ready to show in the form. */
export async function logInWithEmail(
  userNick: string,
  userPassword: string
): Promise<void> {
  try {
    const apolloClient = await initializeApollo();
    const result = await apolloClient.mutate({
      mutation: LOGIN,
      variables: { input: { userNick, userPassword } },
      fetchPolicy: 'network-only',
    });
    const loginData = result?.data?.login;
    if (!loginData?.accessToken) throw new Error('No access token received');
    userVar(loginData);
    updateStorage({ jwtToken: loginData.accessToken });
    updateUserInfo(loginData.accessToken);
  } catch (err) {
    console.warn('login err', err);
    await logOut().catch(() => undefined);
    throw loginError(err);
  }
}

export async function googleLogIn(token: string): Promise<void> {
  try {
    const apolloClient = await initializeApollo();
    const result = await apolloClient.mutate({
      mutation: GOOGLE_LOGIN,
      variables: { token },
      fetchPolicy: 'network-only',
    });

    const { accessToken } = result?.data?.googleLogIn;
    if (accessToken) {
      updateStorage({ jwtToken: accessToken });
      updateUserInfo(accessToken);
    } else {
      throw new Error(tr('No access token received'));
    }
  } catch (err: any) {
    const errorMessage =
      err?.graphQLErrors?.[0]?.message ||
      err?.message ||
      tr('Google login failed');
    throw new Error(errorMessage);
  }
}

export async function signUpNew(input: {
  userNick?: string;
  fullName?: string;
  email: string;
  password: string;
  memberType: 'buyer' | 'provider';
}): Promise<void> {
  try {
    const apolloClient = await initializeApollo();
    
    const userNick = input.userNick || input.fullName || '';
    const userEmail = input.email || '';
    
    if (!userNick || !userEmail || !input.password) {
      throw new Error(tr('Please fill in all required fields'));
    }
    
    // SignupInput matches login (LoginInput): required `userPassword`, not `password`.
    const userInput = {
      userEmail: userEmail.trim().toLowerCase(),
      userPassword: input.password,
      userNick: userNick.trim(),
      userRole: input.memberType.toUpperCase() as 'BUYER' | 'PROVIDER',
    };

    console.log(tr('Sending signup request:'), {
      input: {
        ...userInput,
        userPassword: '***',
      },
    });

    const result = await apolloClient.mutate({
      mutation: SIGNUP,
      variables: { input: userInput },
      fetchPolicy: 'network-only',
    });

    const signupResponse = result?.data?.signup;
    if (!signupResponse?.accessToken) {
      throw new Error(tr('No access token received'));
    }
    
    const { accessToken, user } = signupResponse;
    
    userVar({
      ...user,
      accessToken,
      userOrganization: user?.userOrganization || null,
    });
    updateStorage({ jwtToken: accessToken });
  } catch (err: any) {
    console.warn(tr('Signup error details:'), {
      graphQLErrors: err?.graphQLErrors,
      networkError: err?.networkError,
      message: err?.message,
      fullError: err,
    });

    let errorMessage = tr('Signup failed. Please try again.');
    
    if (err?.graphQLErrors && err.graphQLErrors.length > 0) {
      const graphQLError = err.graphQLErrors[0];
      errorMessage = graphQLError.message || errorMessage;
      
      if (graphQLError.extensions?.exception?.message) {
        errorMessage = graphQLError.extensions.exception.message;
      }
      
      if (graphQLError.extensions?.validationErrors) {
        const validationErrors = graphQLError.extensions.validationErrors;
        errorMessage = validationErrors.map((v: any) => 
          Object.values(v.constraints || {}).join(', ')
        ).join('; ') || errorMessage;
      }
    } else if (err?.networkError) {
      errorMessage = tr('Network error. Please check your connection.');
    } else if (err?.message) {
      errorMessage = err.message;
    }
    
    throw new Error(errorMessage);
  }
}

export function logIn(token: string): void {
  if (typeof window !== 'undefined') {
    updateStorage({ jwtToken: token });
    updateUserInfo(token);
  }
}

export function signUp(token: string): void {
  if (typeof window !== 'undefined') {
    updateStorage({ jwtToken: token });
    updateUserInfo(token);
  }
}

/** True while the visitor is logged in to a private demo sandbox. */
export function isDemoSandbox(): boolean {
  if (typeof window === 'undefined') return false;
  const token = getJwtToken();
  return !!(token && (decodeJWT(token) as any)?.demoSandboxId);
}

export async function logOut(): Promise<void> {
  if (typeof window !== 'undefined') {
    const { initializeApollo } = await import('../../apollo/client');
    const apolloClient = initializeApollo();
    // Delete the demo sandbox while we still have its token. If this fails, the server removes it when it expires.
    if (isDemoSandbox()) {
      const { END_DEMO_SANDBOX } = await import('../../apollo/user/mutation');
      await apolloClient.mutate({ mutation: END_DEMO_SANDBOX }).catch(() => undefined);
    }

    localStorage.removeItem('accessToken');
    userVar({});
    await apolloClient.clearStore();
  }
}

function isJwtExpired(token: string): boolean {
  const claims = decodeJWT<{ exp?: number }>(token);
  if (claims?.exp == null) return false;
  return Date.now() >= claims.exp * 1000;
}

/** The logged-in user's id, read from the token: userVar is empty after a page reload. */
export function getTokenUserId(): string {
  const token = getJwtToken();
  return String((token && decodeJWT(token)?._id) || '');
}

/** BUYER, PROVIDER or ADMIN, read from the token: known on the very first render, unlike userVar. */
export function getTokenRole(): string {
  const token = getJwtToken();
  return String((token && decodeJWT(token)?.userRole) || '').toUpperCase();
}

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  const token = getJwtToken();
  if (!token) return false;
  if (isJwtExpired(token)) {
    void logOut();
    return false;
  }
  return true;
}

export function getCurrentUser(): User | null {
  const user = userVar();
  return user?._id ? user : null;
}
