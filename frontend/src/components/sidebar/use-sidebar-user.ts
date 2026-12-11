import { useGetProfileQuery, useLogoutMutation } from '#/features/auth/authApi';
import { baseApi } from '@/lib/apiClient';
import { store } from '@/lib/store';
import * as React from 'react';

export type SidebarUserProfile = {
  fullName?: string;
  userName?: string;
  email?: string;
  avatarUrl?: string;
};

export function useSidebarUser() {
  const [isMounted, setIsMounted] = React.useState(false);

  const { data: profileResponse, isLoading: isUserLoading } = useGetProfileQuery();
  const [logout] = useLogoutMutation();

  const rawProfile =
    (profileResponse as { data?: SidebarUserProfile } | undefined)?.data ?? profileResponse;
  const user = rawProfile as SidebarUserProfile | undefined;

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSignOut = React.useCallback(async () => {
    try {
      await logout(undefined).unwrap();
    } catch (e) {
      console.error(e);
    } finally {
      store.dispatch(baseApi.util.resetApiState());
      document.cookie = 'AumoFinance.Session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.replace('/');
    }
  }, [logout]);

  return {
    user,
    isLoading: !isMounted || isUserLoading,
    handleSignOut,
  };
}
