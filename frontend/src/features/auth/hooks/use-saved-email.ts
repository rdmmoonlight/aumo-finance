'use client';

import { useCallback, useEffect } from 'react';
import { UseFormSetValue } from 'react-hook-form';
import { SAVED_EMAIL_STORAGE_KEY } from '../constants/auth.constants';
import type { AuthMode } from '../types/auth-form.types';
import type { AuthFormData } from '../types';

interface UseSavedEmailParams {
  mode: AuthMode;
  setValue: UseFormSetValue<AuthFormData>;
}

export function useSavedEmail({ mode, setValue }: UseSavedEmailParams) {
  useEffect(() => {
    const saved = localStorage.getItem(SAVED_EMAIL_STORAGE_KEY);
    if (saved && mode === 'login') {
      setValue('email', saved);
      setValue('keepMe', true);
    }
  }, [setValue, mode]);

  const getSavedEmail = useCallback((): string | null => {
    return localStorage.getItem(SAVED_EMAIL_STORAGE_KEY);
  }, []);

  const persistEmailPreference = useCallback((email: string, keepMe?: boolean) => {
    if (keepMe) {
      localStorage.setItem(SAVED_EMAIL_STORAGE_KEY, email);
    } else {
      localStorage.removeItem(SAVED_EMAIL_STORAGE_KEY);
    }
  }, []);

  return { getSavedEmail, persistEmailPreference };
}
