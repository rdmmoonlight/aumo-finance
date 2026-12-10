'use client';

import { PanelLeft, PanelLeftClose } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarHeader, useSidebar } from '@/components/ui/sidebar';

export function DashboardSidebarCollapse() {
  const { toggleSidebar, state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={toggleSidebar}>
      {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
    </Button>
  );
}

export function AppSidebarHeader() {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <SidebarHeader
      className={`border-b shrink-0 flex items-center gap-2 ${
        isCollapsed ? 'flex-col justify-center p-2.5 gap-3' : 'flex-row justify-between p-3.5'
      }`}
    >
      {isCollapsed ? (
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
          <img
            src="/favicon.ico"
            alt="Aumo"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
          />
        </div>
      ) : (
        <h2 className="text-xl font-bold tracking-tight truncate">Aumo Finance</h2>
      )}
      <DashboardSidebarCollapse />
    </SidebarHeader>
  );
}
