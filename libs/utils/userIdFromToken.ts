import { getJwtToken, decodeJWT } from '@/libs/auth';

/** The signed-in user id read from the login token, or null. */
export function getUserIdFromToken(): string | null {
  const token = getJwtToken();
  if (token) {
    try {
      const claims = decodeJWT(token);
      return claims?._id || claims?.userId || null;
    } catch (e) {
      return null;
    }
  }
  return null;
}
