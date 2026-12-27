import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../auth';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

/** True once we know an admin is logged in. Everyone else is sent away. The server checks again on every call. */
export function useAdminPage(): boolean {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/admin/login');
      return;
    }
    const role = getTokenRole();
    if (role && !isAdminPortalRole(role)) {
      router.push(role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard');
      return;
    }
    setReady(true);
  }, [router, currentUser]);
  return ready;
}

export function AdminShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      <AdminSidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <AdminHeader title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto bg-dashboard-canvas">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
