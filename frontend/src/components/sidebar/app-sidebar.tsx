'use client';

import * as React from 'react';
import { Link, useLocation } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  BookOpen,
  Calendar,
  FileBarChart,
  FileSpreadsheet,
  Home,
  LayoutDashboard,
  PanelLeft,
  PanelLeftClose,
  Settings,
} from 'lucide-react';
import { SidebarNavUser } from './sidebar-nav-user';

export function DashboardSidebarCollapse() {
  const { toggleSidebar, state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  return (
    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={toggleSidebar}>
      {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
    </Button>
  );
}

const navigation = [
  { title: 'Home', url: '/home', icon: Home },
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Periods', url: '/periods', icon: Calendar },
  { title: 'Chart of Accounts', url: '/chart-of-accounts', icon: BookOpen },
  { title: 'Journal Entry', url: '/journal-entry', icon: FileSpreadsheet },
  { title: 'Reports', url: '/reports', icon: FileBarChart },
  { title: 'Settings', url: '/settings', icon: Settings },
];

export function AppSidebar() {
  const pathname = useLocation().pathname;
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  const ICON_CLASS = 'h-4 w-4 shrink-0';

  return (
    <Sidebar
      variant="floating"
      collapsible="icon"
      className="top-[var(--topbar-height,3.5rem)] h-[calc(100svh-var(--topbar-height,3.5rem))] flex flex-col justify-between"
      style={
        {
          '--sidebar-width': '255px',
          '--sidebar-width-icon': '4rem',
        } as React.CSSProperties
      }
    >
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

      <SidebarContent className="p-2.5 flex-1 overflow-y-auto">
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase tracking-widest text-muted-foreground mb-2 px-2 group-data-[collapsible=icon]:hidden">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.url ||
                  (item.url !== '/home' && pathname.startsWith(item.url + '/'));

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className="text-sm h-8 font-normal px-2"
                    >
                      <Link to={item.url} className="flex items-center gap-2.5">
                        <Icon className={ICON_CLASS} />
                        <span className="truncate group-data-[collapsible=icon]:hidden">
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarNavUser />

      <SidebarRail />
    </Sidebar>
  );
}
