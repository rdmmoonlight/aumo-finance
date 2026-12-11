'use client';

import * as React from 'react';
import { Sidebar, SidebarRail } from '@/components/ui/sidebar';
import { AppSidebarHeader } from './AppSidebarHeader';
import { AppSidebarNav } from './AppSidebarNav';
import { SidebarNavUser } from './sidebar-nav-user';

export function AppSidebar() {
  return (
    <Sidebar
      variant="floating"
      collapsible="icon"
      className="top-[calc(var(--topbar-height,3.5rem)+8opx)] h-[calc(100svh-var(--topbar-height,3.5rem)-189px)] flex flex-col justify-between"
      style={
        {
          '--sidebar-width': '255px',
          '--sidebar-width-icon': '4rem',
        } as React.CSSProperties
      }
    >
      <AppSidebarHeader />
      <AppSidebarNav />
      <SidebarNavUser />
      <SidebarRail />
    </Sidebar>
  );
}
