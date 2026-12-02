'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Search } from 'lucide-react';
import * as React from 'react';
import { useLocation } from 'react-router';
import { useGetProfileQuery } from '../../features/auth/api/authApi';
import { NotificationPopover } from './notification-popover';
import { TopBarStatus } from './top-bar-status';

export function AppTopBar() {
  const pathname = useLocation().pathname;

  const { data: profileResponse, isLoading: isProfileLoading } = useGetProfileQuery();
  const isAuthenticated = !isProfileLoading && !!profileResponse?.data;

  const pathSegments = pathname.split('/').filter(Boolean);

  return (
    <header className="flex flex-col w-full border-b bg-background sticky top-0 z-10 shadow-sm">
      {/* KELOMPOK 1: Bar Utama (Search & Notifications) */}
      <div className="flex h-16 items-center justify-between pl-3 pr-4 gap-4">
        <div className="flex items-center flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Cari transaksi, akun, atau laporan..."
              className="pl-9 bg-muted/40 text-sm focus-visible:bg-background"
            />
          </div>
        </div>

        <div className="flex items-center">
          <NotificationPopover isAuthenticated={isAuthenticated} />
        </div>
      </div>

      <Separator />

      {/* KELOMPOK 2: Bar Sekunder */}
      <div className="flex h-10 items-center justify-between pl-3 pr-4 bg-muted/20 text-xs">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/home" className="text-xs">
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            {pathSegments.map((segment: string, index: number) => {
              if (segment === 'home' && index === 0) return null;

              const url = `/${pathSegments.slice(0, index + 1).join('/')}`;
              const isLast = index === pathSegments.length - 1;
              const formattedName = decodeURIComponent(segment)
                .replace(/-/g, ' ')
                .replace(/\b\w/g, (l) => l.toUpperCase());

              return (
                <React.Fragment key={url}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage className="text-xs font-semibold">
                        {formattedName}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={url} className="text-xs">
                        {formattedName}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <TopBarStatus isAuthenticated={isAuthenticated} />
      </div>
    </header>
  );
}
