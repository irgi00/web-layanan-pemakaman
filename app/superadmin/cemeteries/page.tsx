'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Loader2 } from 'lucide-react';
import { CloudinaryUpload } from '@/components/cloudinary-upload';
import { CemeteryImage } from '@/components/cemetery-image';
import { DashboardHero, DashboardSection, DashboardStatCard } from '@/components/dashboard-shell';
import { PortalShell } from '@/components/portal-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DEFAULT_CEMETERY_IMAGE, isSupportedCemeteryImageUrl } from '@/lib/cemetery-image';
import { cemeteryLabels } from '@/lib/labels';

interface CemeteryItem {
  id: string;
  name: string;
  location: string | null;
  city?: string | null;
  province?: string | null;
  imageUrl?: string | null;
  totalPlots?: number;
  availablePlots?: number;
  totalBookings?: number;
  totalRevenue?: number;
  admins?: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  }>;
}

export default function SuperadminCemeteriesPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cemeteries, setCemeteries] = useState<CemeteryItem[]>([]);
  const [selectedCemeteryId, setSelectedCemeteryId] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [savingImage, setSavingImage] = useState(false);
  const [imageFormError, setImageFormError] = useState<string | null>(null);
  const [imageFormSuccess, setImageFormSuccess] = useState<string | null>(null);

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
        setUserEmail(me.email);

        const cemRes = await fetch('/api/superadmin/cemeteries');
        if (!cemRes.ok) throw new Error(cemeteryLabels.loadErrorGenericList);
        const cemData = await cemRes.json();
        const nextCemeteries = cemData.cemeteries || [];
        setCemeteries(nextCemeteries);
        setSelectedCemeteryId((currentValue: string) => currentValue || nextCemeteries[0]?.id || '');
      } catch (err) {
        console.error(err);
        setError(cemeteryLabels.loadErrorGenericList);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, [router]);

  useEffect(() => {
    const selectedCemetery = cemeteries.find((cemetery) => cemetery.id === selectedCemeteryId);
    setImageUrlInput(selectedCemetery?.imageUrl ?? '');
  }, [cemeteries, selectedCemeteryId]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const selectedCemetery =
    cemeteries.find((cemetery) => cemetery.id === selectedCemeteryId) || null;

  const handleSaveImage = async () => {
    if (!selectedCemeteryId) {
      setImageFormError(cemeteryLabels.selectFirst);
      setImageFormSuccess(null);
      return;
    }

    const trimmedImageUrl = imageUrlInput.trim();

    if (trimmedImageUrl && !isSupportedCemeteryImageUrl(trimmedImageUrl)) {
      setImageFormError(cemeteryLabels.saveImageValidation);
      setImageFormSuccess(null);
      return;
    }

    try {
      setSavingImage(true);
      setImageFormError(null);
      setImageFormSuccess(null);

      const response = await fetch('/api/admin/cemetery', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          cemeteryId: selectedCemeteryId,
          imageUrl: trimmedImageUrl,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || cemeteryLabels.saveImageError);
      }

      const updatedCemetery = body.cemetery as CemeteryItem | undefined;

      if (updatedCemetery) {
        setCemeteries((currentCemeteries) =>
          currentCemeteries.map((cemetery) =>
            cemetery.id === updatedCemetery.id
              ? {
                  ...cemetery,
                  ...updatedCemetery,
                }
              : cemetery
          )
        );
      }

      setImageFormSuccess(trimmedImageUrl ? cemeteryLabels.saveImageSuccess : cemeteryLabels.saveImageCleared);
    } catch (saveError) {
      console.error('Save superadmin cemetery image error', saveError);
      setImageFormError(
        saveError instanceof Error
          ? saveError.message
          : cemeteryLabels.saveImageErrorGeneric
      );
    } finally {
      setSavingImage(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_34%),linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(246,248,251,1))] px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <Card className="border-white/70 bg-white/90 p-8">{cemeteryLabels.loading}</Card>
        </div>
      </div>
    );
  }

  return (
    <PortalShell
      role="SUPER_ADMIN"
      roleLabel={cemeteryLabels.superAdminRole}
      title={cemeteryLabels.pageTitleSuperAdmin}
      description={cemeteryLabels.pageDescriptionSuperAdmin}
      userEmail={userEmail}
      onLogout={handleLogout}
      headerSlot={
        <Badge className="rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
          {userEmail}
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
          <DashboardHero
            eyebrow={cemeteryLabels.masterData}
            title={cemeteryLabels.networkTitle}
            description={cemeteryLabels.networkDescription}
          />

          <div className="grid gap-4 md:grid-cols-3">
            <DashboardStatCard
              label={cemeteryLabels.statTotal}
              value={cemeteries.length}
              description={cemeteryLabels.statTotalDescription}
              icon={Building2}
              accentClassName="bg-violet-500/10 text-violet-600"
            />
            <DashboardStatCard
              label={cemeteryLabels.statPlots}
              value={cemeteries.reduce((sum, c) => sum + (c.totalPlots ?? 0), 0)}
              description={cemeteryLabels.statPlotsDescription}
              icon={Building2}
              accentClassName="bg-emerald-500/10 text-emerald-600"
            />
            <DashboardStatCard
              label={cemeteryLabels.statAvailable}
              value={cemeteries.reduce((sum, c) => sum + (c.availablePlots ?? 0), 0)}
              description={cemeteryLabels.statAvailableDescription}
              icon={Building2}
              accentClassName="bg-sky-500/10 text-sky-600"
            />
          </div>

          <DashboardSection
            title={cemeteryLabels.sectionTitleSuperAdmin}
            description={cemeteryLabels.sectionDescriptionSuperAdmin}
          >
            <div className="grid gap-6 rounded-[24px] border border-border/70 bg-white/70 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)]">
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="selected-cemetery">{cemeteryLabels.selectPrompt}</Label>
                  <select
                    id="selected-cemetery"
                    value={selectedCemeteryId}
                    onChange={(event) => setSelectedCemeteryId(event.target.value)}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">{cemeteryLabels.selectPromptEmpty}</option>
                    {cemeteries.map((cemetery) => (
                      <option key={cemetery.id} value={cemetery.id}>
                        {cemetery.name}
                      </option>
                    ))}
                  </select>
                </div>

                <CloudinaryUpload
                  value={imageUrlInput}
                  onChange={setImageUrlInput}
                  previewAlt={
                    selectedCemetery
                      ? `${cemeteryLabels.previewAltPrefix} ${selectedCemetery.name}`
                      : cemeteryLabels.previewAltPrefix
                  }
                  inputLabel={cemeteryLabels.imageInputLabel}
                  inputPlaceholder={cemeteryLabels.imageInputPlaceholder}
                  helperText={cemeteryLabels.imageHelperText}
                  emptyStateTitle={cemeteryLabels.imageEmptyTitleSuperAdmin}
                  emptyStateDescription={cemeteryLabels.imageEmptyDescriptionSuperAdmin}
                  fallbackSrc={DEFAULT_CEMETERY_IMAGE}
                  clearButtonText={cemeteryLabels.clearButtonText}
                  disabled={!selectedCemetery}
                  showPreview={false}
                />

                {selectedCemetery && (
                  <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
                    <p className="font-medium text-foreground">{selectedCemetery.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedCemetery.location || cemeteryLabels.locationDisplayEmpty}
                    </p>
                  </div>
                )}

                {imageFormError && (
                  <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {imageFormError}
                  </div>
                )}

                {imageFormSuccess && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {imageFormSuccess}
                  </div>
                )}

                <Button
                  type="button"
                  onClick={handleSaveImage}
                  disabled={!selectedCemetery || savingImage}
                  className="rounded-full"
                >
                  {savingImage ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {cemeteryLabels.saveImageButtonLoading}
                    </>
                  ) : (
                    cemeteryLabels.saveImageButton
                  )}
                </Button>
              </div>

              <div className="space-y-4 rounded-[24px] border border-border/70 bg-card/80 p-5">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{cemeteryLabels.publicPreviewTitle}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {cemeteryLabels.publicPreviewDescription}
                  </p>
                </div>
                <div className="overflow-hidden rounded-[20px] border border-border/70 bg-muted/30">
                  <CemeteryImage
                    src={imageUrlInput}
                    alt={
                      selectedCemetery
                        ? `${cemeteryLabels.previewAltPrefix} ${selectedCemetery.name}`
                        : cemeteryLabels.previewAltPrefix
                    }
                    className="h-64 w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </DashboardSection>

          <DashboardSection
            title={cemeteryLabels.tableTitleSuperAdmin}
            description={cemeteryLabels.tableDescriptionSuperAdmin}
          >
            <div className="overflow-hidden rounded-[24px] border border-border/70">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>{cemeteryLabels.tableName}</TableHead>
                      <TableHead>{cemeteryLabels.tableLocation}</TableHead>
                      <TableHead>{cemeteryLabels.tableTotalPlots}</TableHead>
                      <TableHead>{cemeteryLabels.tableAvailable}</TableHead>
                      <TableHead>{cemeteryLabels.tableBookings}</TableHead>
                      <TableHead>{cemeteryLabels.tableAdmins}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cemeteries.map((cemetery) => (
                      <TableRow key={cemetery.id} className="bg-white/70">
                        <TableCell className="font-medium">{cemetery.name}</TableCell>
                        <TableCell>{cemetery.location || '-'}</TableCell>
                        <TableCell>{cemetery.totalPlots ?? 0}</TableCell>
                        <TableCell>{cemetery.availablePlots ?? 0}</TableCell>
                        <TableCell>{cemetery.totalBookings ?? 0}</TableCell>
                        <TableCell>{cemetery.admins?.length ?? 0}</TableCell>
                      </TableRow>
                    ))}
                    {cemeteries.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-muted-foreground"
                        >
                          {cemeteryLabels.emptyState}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </DashboardSection>
        </div>
      </div>
    </PortalShell>
  );
}
