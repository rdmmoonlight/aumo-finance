'use client';

import { ChevronsUpDown, LogOut, Settings } from 'lucide-react';
import { Link } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { SidebarUserAvatar } from './SidebarUserAvatar';
import { useSidebarUser } from './use-sidebar-user';

export function SidebarNavUser() {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const { user, isLoading, handleSignOut } = useSidebarUser();

  return (
    <SidebarFooter
      className={`border-t shrink-0 ${isCollapsed ? 'p-2 flex justify-center' : 'p-2.5'}`}
    >
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              {isCollapsed ? (
                <SidebarMenuButton
                  tooltip={user?.fullName || user?.userName || 'Account'}
                  className="mx-auto flex size-9 items-center justify-center rounded-full p-0 hover:bg-accent"
                >
                  <SidebarUserAvatar user={user} />
                </SidebarMenuButton>
              ) : (
                <SidebarMenuButton className="h-auto w-full justify-between px-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5 text-left">
                    <SidebarUserAvatar user={user} className="h-8 w-8 shrink-0" />
                    <div className="flex min-w-0 flex-col truncate">
                      <span className="truncate text-sm font-medium leading-tight">
                        {isLoading ? 'Memuat...' : user?.fullName || user?.userName || 'Guest'}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {isLoading ? '...' : user?.email || 'Tidak ada email'}
                      </span>
                    </div>
                  </div>
                  <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                </SidebarMenuButton>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side={isCollapsed ? 'right' : 'top'}
              sideOffset={8}
              className="w-56"
            >
              <DropdownMenuItem asChild className="text-sm">
                <Link to="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut} className="text-sm text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
