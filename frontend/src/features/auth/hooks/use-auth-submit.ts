'use client';

import { useState } from 'react';
import { store } from '@/lib/store';
import { authApi } from '../api/authApi';
import { DEFAULT_REDIRECT_PATH, RATE_LIMIT_LOCK_SECONDS } from '../constants/auth.constants';
import { lockedMessage, useLoginThrottle } from './use-login-throttle';
import type { AuthErrorPayload, AuthMode } from '../types/auth-form.types';
import type { AuthFormData } from '../types';

interface UseAuthSubmitParams {
  mode: AuthMode;
  onSuccess?: () => void;
  redirectTo?: string | null;
  persistEmailPreference: (email: string, keepMe?: boolean) => void;
}

export function useAuthSubmit({
  mode,
  onSuccess,
  redirectTo,
  persistEmailPreference,
}: UseAuthSubmitParams) {
  const [apiErr, setApiErr] = useState('');
  const [isPending, setIsPending] = useState(false);
  const throttle = useLoginThrottle();

  const completeAuth = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      const target = redirectTo || DEFAULT_REDIRECT_PATH;
      window.location.replace(target);
    }
  };

  const submitCredentials = async (values: AuthFormData): Promise<void> => {
    if (mode === 'login' && throttle.isLocked) {
      setApiErr(lockedMessage(throttle.remainingSeconds));
      return;
    }

    setApiErr('');
    setIsPending(true);

    try {
      const result = await store.dispatch(
        authApi.endpoints.login.initiate({
          email: values.email,
          password: values.password,
          rememberMe: values.keepMe ?? false,
          isMobileClient: false,
        })
      );

      if (result.error || !result.data?.success) {
        const errorData = result.error as AuthErrorPayload | undefined;
        const status = errorData?.status;
        let msg =
          errorData?.data?.message ||
          errorData?.data?.title ||
          (status === 'FETCH_ERROR'
            ? 'Gagal terhubung ke server backend.'
            : 'Email atau password salah.');

        if (mode === 'login') {
          if (status === 429) {
            throttle.lockNow();
            msg = lockedMessage(RATE_LIMIT_LOCK_SECONDS);
          } else if (status !== 'FETCH_ERROR') {
            const next = throttle.attemptsLeft - 1;
            throttle.registerFailure(errorData?.data?.lockoutEnd);
            msg =
              next > 0
                ? `${msg} Sisa percobaan: ${next}.`
                : `Terlalu banyak percobaan gagal. Silakan istirahat dulu selama ${RATE_LIMIT_LOCK_SECONDS} detik.`;
          }
        }

        setApiErr(msg);
        return;
      }

      if (mode === 'login') {
        throttle.registerSuccess();
      }
      persistEmailPreference(values.email, values.keepMe);
      completeAuth();
    } catch {
      setApiErr('Terjadi kesalahan sistem saat mencoba masuk.');
    } finally {
      setIsPending(false);
    }
  };

  const submitGoogleToken = async (idToken: string): Promise<void> => {
    setApiErr('');
    setIsPending(true);

    try {
      const result = await store.dispatch(
        authApi.endpoints.googleLogin.initiate({
          idToken,
          isMobileClient: false,
        })
      );

      if (result.error || !result.data?.success) {
        const errorData = result.error as AuthErrorPayload | undefined;
        setApiErr(errorData?.data?.message || 'Gagal verifikasi Google.');
        return;
      }

      completeAuth();
    } catch {
      setApiErr('Gagal verifikasi Google.');
    } finally {
      setIsPending(false);
    }
  };

  return {
    apiErr,
    setApiErr,
    isPending,
    throttle,
    submitCredentials,
    submitGoogleToken,
  };
}
