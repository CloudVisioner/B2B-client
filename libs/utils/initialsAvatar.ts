/**
 * Picture with initials, used when an image is missing (for example old `uploads/` files that no longer exist).
 * Host `ui-avatars.com` is already allowed in next.config.js.
 */
export function initialsAvatarUrl(name: string | null | undefined, size = 160): string {
  const label = (name || '').trim() || 'Org';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(label)}&background=4F46E5&color=fff&size=${size}`;
}

/** For `<img onError={...}>`: show initials once. If the initials picture also fails, stop (no loop). */
export function showInitialsOnError(e: { currentTarget: HTMLImageElement }, name: string | null | undefined): void {
  const img = e.currentTarget;
  if (img.src.includes('ui-avatars.com')) return;
  img.src = initialsAvatarUrl(name);
}
