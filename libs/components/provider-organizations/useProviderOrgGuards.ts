import { useEffect } from 'react';
import { isLoggedIn } from '../../auth';

type UseProviderOrgGuardsProps =
  Record<'setMounted' | 'router' | 'currentUser' | 'successTimeoutRef' | 'imageBlobUrlRef', any>;

export function useProviderOrgGuards({ setMounted, router, currentUser, successTimeoutRef, imageBlobUrlRef }: UseProviderOrgGuardsProps) {
  // Auth / role gate (keep deps tight to avoid reruns that feel like "auto loops")
  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/login');
      return;
    }

    const role = currentUser?.userRole;
    if (role && role !== 'PROVIDER' && role !== 'provider') {
      router.push('/dashboard');
    }
  }, [router, currentUser?.userRole]);

  // Cleanup "zombies" on unmount (timeouts + blob URLs)
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
      if (imageBlobUrlRef.current) {
        URL.revokeObjectURL(imageBlobUrlRef.current);
        imageBlobUrlRef.current = null;
      }
    };
  }, []);
}
