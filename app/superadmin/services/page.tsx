'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ServiceManagementPage } from '@/components/service-management-page';

interface MeResponse {
  id: string;
  email: string;
  role: string;
}

export default function SuperadminServicesPage() {
  const router = useRouter();
  const [user, setUser] = useState<MeResponse | null>(null);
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
        if (me.role !== 'SUPER_ADMIN') {
          router.push('/admin/dashboard');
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
      user={{ id: user.id, email: user.email, role: user.role }}
      role="SUPER_ADMIN"
      roleLabel="Super Admin"
      onLogout={handleLogout}
      serviceApiBasePath="/api/superadmin/services"
      cemeteriesApiPath="/api/superadmin/cemeteries"
    />
  );
}
