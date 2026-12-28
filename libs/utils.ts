import { dateLocale, tr } from './i18n';
import { nameProblem } from './utils/name';
/**
 * Backend DTO limits (UpdateUser / UpdateAdminProfile): enforce on the client so saves don’t loop on validation errors.
 */
export const PROFILE_USER_NICK_MIN = 2;
export const PROFILE_USER_NICK_MAX = 50;
export const PROFILE_USER_DESCRIPTION_MAX = 500;

export function clampUserNick(raw: string): string {
  return raw.trim().slice(0, PROFILE_USER_NICK_MAX);
}

export function clampUserDescription(raw: string): string {
  return raw.trim().slice(0, PROFILE_USER_DESCRIPTION_MAX);
}

/** Returns an error message if invalid, otherwise null. */
export function getUserNickValidationError(raw: string): string | null {
  const n = clampUserNick(raw);
  const problem = n && nameProblem(n);
  if (problem) return problem;
  if (n.length < PROFILE_USER_NICK_MIN) {
    return tr('Display name must be {min}–{max} characters (spaces at the ends don’t count).', { min: PROFILE_USER_NICK_MIN, max: PROFILE_USER_NICK_MAX });
  }
  return null;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString(dateLocale());
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/** Converts relative image paths to full URLs (implemented in config/urls.ts). */
export { getImageUrl } from '@/config/urls';
