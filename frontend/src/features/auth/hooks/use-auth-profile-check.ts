'use client';

import { useEffect, useRef, useState } from 'react';
import { store } from '@/lib/store';
import { authApi } from '../api/authApi';
import { DEFAULT_REDIRECT_PATH } from '../constants/auth.constants';

interface UseAuthProfileCheckParams {
  onSuccess?: () => void;
  redirectTo?: string | null;
}

export function useAuthProfileCheck({
  onSuccess,
  redirectTo,
}: UseAuthProfileCheckParams): { isCheckingProfile: boolean } {
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  const onSuccessRef = useRef(onSuccess);
  const redirectToRef = useRef(redirectTo);
  onSuccessRef.current = onSuccess;
  redirectToRef.current = redirectTo;

  useEffect(() => {
    let isMounted = true;

    async function checkAuthProfile() {
      setIsCheckingProfile(true);
      try {
        const result = await store.dispatch(
          authApi.endpoints.getProfile.initiate(undefined, {
            subscribe: false,
          })
        );

        if (isMounted && !result.isError && !result.error && result.data?.success) {
          if (onSuccessRef.current) {
            onSuccessRef.current();
          } else {
            const target = redirectToRef.current || DEFAULT_REDIRECT_PATH;
            window.location.replace(target);
          }
        }
      } catch {
        // Biarkan form tetap tampil jika pengecekan profil gagal
      } finally {
        if (isMounted) setIsCheckingProfile(false);
      }
    }

    checkAuthProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return { isCheckingProfile };
}
