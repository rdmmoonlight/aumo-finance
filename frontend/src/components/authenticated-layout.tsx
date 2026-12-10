'use client';

import { AppTopBar } from '#/components/topbar/app-topbar';
import { AppFooter } from '@/components/app-footer';
import { AppSidebar } from '@/components/sidebar/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useSessionGuard } from '@/features/auth/hooks/use-session-guard';
import { PeriodsLoadingOverlay } from '@/features/periods/components/periods-loading-overlay';
import type { CSSProperties } from 'react';
import { Outlet } from 'react-router';

const TOPBAR_HEIGHT = '3.5rem'; // 56px (h-14)

export default function AuthenticatedLayout() {
  const { isAuthLoading, isAuthError } = useSessionGuard();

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
        style={{ '--topbar-height': TOPBAR_HEIGHT } as CSSProperties}
      >
        <header className="sticky top-0 z-40 h-14 w-full shrink-0 border-b bg-background">
          <AppTopBar />
        </header>

        <div className="flex min-h-0 flex-1">
          <SidebarProvider
            className="min-h-[calc(100svh-var(--topbar-height))] flex-1"
            style={
              {
                '--sidebar-width': '285px',
                '--sidebar-width-icon': '3.5rem',
              } as CSSProperties
            }
          >
            <AppSidebar />
            <SidebarInset className="flex min-w-0 flex-1 flex-col">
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
