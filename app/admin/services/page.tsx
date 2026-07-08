'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ServiceManagementPage } from '@/components/service-management-page';

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  cemeteryId?: string | null;
}

export default function AdminServicesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const meResponse = await fetch('/api/admin/me', { cache: 'no-store' });
        if (!meResponse.ok) {
          router.push('/admin/login');
          return;
        }

        const me = await meResponse.json();
        if (me.role !== 'CEMETERY_ADMIN' && me.role !== 'SUPER_ADMIN') {
          router.push('/dashboard');
          return;
        }

        setUser(me);
      } catch (error) {
        console.error(error);
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading || !user) {
    return null;
  }

  return (
    <ServiceManagementPage
      user={{ id: user.id, email: user.email, role: user.role, cemeteryId: user.cemeteryId }}
      role={user.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'CEMETERY_ADMIN'}
      roleLabel={user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Cemetery Admin'}
      onLogout={handleLogout}
      serviceApiBasePath="/api/admin/services"
    />
  );
}
