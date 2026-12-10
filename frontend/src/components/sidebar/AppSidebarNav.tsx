'use client';

import { Link, useLocation } from 'react-router';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { SIDEBAR_NAV_ITEMS } from './sidebar-nav.config';

const ICON_CLASS = 'h-4 w-4 shrink-0';

export function AppSidebarNav() {
  const pathname = useLocation().pathname;

  return (
    <SidebarContent className="p-2.5 flex-1 overflow-y-auto">
      <SidebarGroup>
        <SidebarGroupLabel className="uppercase tracking-widest text-muted-foreground mb-2 px-2 group-data-[collapsible=icon]:hidden">
          Navigation
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-1">
            {SIDEBAR_NAV_ITEMS.map((item) => {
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
  );
}
