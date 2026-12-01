'use client';

import * as React from 'react';
import { Link } from 'react-router';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { baseApi } from '@/lib/apiClient';
import { store } from '@/lib/store';
import { ChevronsUpDown, LogOut, Settings, User } from 'lucide-react';
import { useGetProfileQuery, useLogoutMutation } from '../features/auth/api/authApi';

export function SidebarNavUser() {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const [isMounted, setIsMounted] = React.useState(false);

  const { data: profileResponse, isLoading: isUserLoading } = useGetProfileQuery();
  const [logout] = useLogoutMutation();

  const user = (profileResponse as any)?.data || profileResponse;

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSignOut = async () => {
    try {
      await logout(undefined).unwrap();
    } catch (e) {
      console.error(e);
    } finally {
      store.dispatch(baseApi.util.resetApiState());
      document.cookie = 'AumoFinance.Session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.replace('/');
    }
  };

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
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={user?.avatarUrl || undefined}
                      alt={user?.fullName || 'User'}
                    />
                    <AvatarFallback className="bg-muted text-xs">
                      {user?.fullName ? (
                        user.fullName.slice(0, 2).toUpperCase()
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                </SidebarMenuButton>
              ) : (
                <SidebarMenuButton className="h-auto w-full justify-between px-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5 text-left">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage
                        src={user?.avatarUrl || undefined}
                        alt={user?.fullName || 'User'}
                      />
                      <AvatarFallback className="bg-muted text-xs">
                        {user?.fullName ? (
                          user.fullName.slice(0, 2).toUpperCase()
                        ) : (
                          <User className="h-4 w-4" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col truncate">
                      <span className="truncate text-sm font-medium leading-tight">
                        {!isMounted || isUserLoading
                          ? 'Memuat...'
                          : user?.fullName || user?.userName || 'Guest'}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {!isMounted || isUserLoading ? '...' : user?.email || 'Tidak ada email'}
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
