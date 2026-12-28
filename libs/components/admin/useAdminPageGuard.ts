import { useEffect } from 'react';
import { NextRouter } from 'next/router';
import { getTokenRole, isAdminPortalRole, isLoggedIn } from '@/libs/auth';

/** Sends visitors who are not admins away from an admin page, and marks the page as mounted. */
export function useAdminPageGuard(router: NextRouter, currentUser: unknown, setMounted: (mounted: boolean) => void) {
  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/admin/login');
      return;
    }
    const role = getTokenRole();
    if (role && !isAdminPortalRole(role)) {
      router.push(role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard');
      return;
    }
  }, [router, currentUser]);
}
