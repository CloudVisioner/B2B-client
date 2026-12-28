import { GRAPHQL_URL } from '@/config/urls';

/** Full address of an uploaded image on the API server. Used by dashboards and settings. */
export function getApiImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) return '';
  // If it's already a full URL (starts with http:// or https://), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // If it's a relative path, prepend the base URL
  const apiUrl =
    GRAPHQL_URL;
  const baseUrl = apiUrl.replace('/graphql', '');
  // Remove leading slash from imagePath if present to avoid double slashes
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${baseUrl}/${cleanPath}`;
}
