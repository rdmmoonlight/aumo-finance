import { authApi } from '@/features/auth/api/authApi';
import { useAppRouter } from '@/lib/router-compat';
import { useCallback, useEffect, useState } from 'react';

export function useSessionGuard() {
  const [refetchProfile] = authApi.useLazyGetProfileQuery();
  const router = useAppRouter();

  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthError, setIsAuthError] = useState(false);

  const verifySession = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const authResult = await refetchProfile();
      const isInvalid = authResult.isError || !authResult.data;
      setIsAuthError(isInvalid);
    } catch {
      setIsAuthError(true);
    } finally {
      setIsAuthLoading(false);
    }
  }, [refetchProfile]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  useEffect(() => {
    if (!isAuthError) return;
    const timer = setTimeout(() => router.replace('/auth'), 800);
    return () => clearTimeout(timer);
  }, [isAuthError, router]);

  return { isAuthLoading, isAuthError };
}
