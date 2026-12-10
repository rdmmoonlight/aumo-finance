'use client';

import { AppTopBar } from '#/components/topbar/app-topbar';
import { AppFooter } from '@/components/app-footer';
import { AppSidebar } from '@/components/sidebar/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { authApi } from '@/features/auth/api/authApi';
import { periodsApi } from '@/features/periods/api/periodsApi';
import { useAppRouter } from '@/lib/router-compat';
import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router';

const TOPBAR_HEIGHT = '3.5rem'; // 56px (h-14)

function PeriodsLoadingOverlay() {
  const { isLoading } = periodsApi.useGetPeriodsOpenInfoQuery();

  if (!isLoading) return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm">
      <p className="text-sm text-muted-foreground">Memuat periode...</p>
    </div>
  );
}

export default function AuthenticatedLayout() {
  const [refetchProfile] = authApi.useLazyGetProfileQuery();
  const router = useAppRouter();

  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthError, setIsAuthError] = useState(false);

  const verifySessionAndLoadData = useCallback(async () => {
    try {
      setIsAuthLoading(true);
      const authResult = await refetchProfile();
      if (authResult.isError || !authResult.data) {
        setIsAuthError(true);
        setIsAuthLoading(false);
        return;
      }
      setIsAuthError(false);
      setIsAuthLoading(false);
    } catch {
      setIsAuthError(true);
    } finally {
      setIsAuthLoading(false);
    }
  }, [refetchProfile]);

  useEffect(() => {
    verifySessionAndLoadData();
  }, [verifySessionAndLoadData]);

  useEffect(() => {
    if (isAuthError) {
      const t = setTimeout(() => router.replace('/auth'), 800);
      return () => clearTimeout(t);
    }
  }, [isAuthError, router]);

  if (isAuthLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Memverifikasi sesi...</p>
      </div>
    );
  }

  if (isAuthError) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">
          Sesi berakhir, mengalihkan ke halaman login...
        </p>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className="flex min-h-svh w-full flex-col"
        style={
          {
            '--topbar-height': TOPBAR_HEIGHT,
          } as React.CSSProperties
        }
      >
        {/* Topbar memanjang penuh dari kiri ke kanan */}
        <header className="sticky top-0 z-40 h-14 w-full shrink-0 border-b bg-background">
          <AppTopBar />
        </header>

        {/* Area di bawah topbar: Sidebar di kiri, Konten + Footer di kanan */}
        <div className="flex flex-1 min-h-0">
          <SidebarProvider
            className="min-h-[calc(100svh-var(--topbar-height))] flex-1"
            style={
              {
                '--sidebar-width': '285px',
                '--sidebar-width-icon': '3.5rem',
              } as React.CSSProperties
            }
          >
            <AppSidebar className="top-[var(--topbar-height)] h-[calc(100svh-var(--topbar-height))]" />
            <SidebarInset className="flex flex-1 flex-col min-w-0">
              <main className="relative flex-1 p-6">
                <PeriodsLoadingOverlay />
                <Outlet />
              </main>
              <AppFooter />
            </SidebarInset>
          </SidebarProvider>
        </div>
      </div>
    </TooltipProvider>
  );
}
