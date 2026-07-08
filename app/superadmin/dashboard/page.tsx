'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, CircleDollarSign, MapPinned, ShieldPlus, Trees, Users } from 'lucide-react';
import { DashboardHero, DashboardStatCard } from '@/components/dashboard-shell';
import { PortalShell } from '@/components/portal-shell';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { dashboardLabels } from '@/lib/labels';
import { formatRupiah } from '@/lib/utils';

interface AdminUser {
  id: string;
  email: string;
  role: string;
}

interface OverviewStats {
  totalCemeteries: number;
  totalPlots: number;
  availablePlots: number;
  totalBookings: number;
  totalUsers: number;
  totalRevenue: number;
  totalCemeteryAdmins: number;
}

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<OverviewStats | null>(null);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const meResponse = await fetch('/api/admin/me');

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

        const overviewResponse = await fetch('/api/superadmin/overview');
        if (!overviewResponse.ok) throw new Error(dashboardLabels.adminDashboardOverviewErrorFallback);
        const overviewData = await overviewResponse.json();
        setStats(overviewData.stats);
      } catch (loadError) {
        console.error(loadError);
        setError(dashboardLabels.superAdminDashboardError);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_34%),linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(246,248,251,1))] px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <Card className="border-white/70 bg-white/90 p-8">{dashboardLabels.superAdminDashboardLoading}</Card>
        </div>
      </div>
    );
  }

  return (
    <PortalShell
      role="SUPER_ADMIN"
      roleLabel={dashboardLabels.superAdminRole}
      title={dashboardLabels.superAdminDashboardTitle}
      description={dashboardLabels.superAdminDashboardDescription}
      userEmail={user?.email}
      onLogout={handleLogout}
      headerSlot={
        <Badge className="rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
          {user?.email}
        </Badge>
      }
    >
      <div className="mx-auto max-w-7xl">
        {error && (
          <Card className="mb-6 border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </Card>
        )}

        <div className="space-y-8">
          {/* Hero */}
          <DashboardHero
            eyebrow={dashboardLabels.superAdminDashboardHeroEyebrow}
            title={dashboardLabels.superAdminDashboardHeroTitle}
            description={dashboardLabels.superAdminDashboardHeroDescription}
          />

          {/* Primary stat cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <DashboardStatCard
              label={dashboardLabels.superAdminTotalPlotsLabel}
              value={stats?.totalPlots ?? 0}
              description={dashboardLabels.superAdminTotalPlotsDescription}
              icon={Trees}
            />
            <DashboardStatCard
              label={dashboardLabels.superAdminBookingsLabel}
              value={stats?.totalBookings ?? 0}
              description={dashboardLabels.superAdminBookingsDescription}
              icon={MapPinned}
              accentClassName="bg-sky-500/10 text-sky-600"
            />
            <DashboardStatCard
              label={dashboardLabels.superAdminUsersLabel}
              value={stats?.totalUsers ?? 0}
              description={dashboardLabels.superAdminUsersDescription}
              icon={Users}
              accentClassName="bg-amber-500/10 text-amber-600"
            />
            <DashboardStatCard
              label={dashboardLabels.superAdminRevenueLabel}
              value={formatRupiah(stats?.totalRevenue ?? 0)}
              description={dashboardLabels.superAdminRevenueDescription}
              icon={CircleDollarSign}
              accentClassName="bg-emerald-500/10 text-emerald-600"
            />
          </div>

          {/* Secondary stat cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <DashboardStatCard
              label={dashboardLabels.superAdminCemeteriesLabel}
              value={stats?.totalCemeteries ?? 0}
              description={dashboardLabels.superAdminCemeteriesDescription}
              icon={Building2}
              accentClassName="bg-violet-500/10 text-violet-600"
            />
            <DashboardStatCard
              label={dashboardLabels.superAdminAvailablePlotsLabel}
              value={stats?.availablePlots ?? 0}
              description={dashboardLabels.superAdminAvailablePlotsDescription}
              icon={Trees}
              accentClassName="bg-teal-500/10 text-teal-600"
            />
            <DashboardStatCard
              label={dashboardLabels.superAdminAdminsLabel}
              value={stats?.totalCemeteryAdmins ?? 0}
              description={dashboardLabels.superAdminAdminsDescription}
              icon={ShieldPlus}
              accentClassName="bg-rose-500/10 text-rose-600"
            />
          </div>

         
        </div>
      </div>
    </PortalShell>
  );
}
