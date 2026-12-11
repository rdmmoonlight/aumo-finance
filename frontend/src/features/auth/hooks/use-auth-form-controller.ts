'use client';

import { useSearchParams } from '@/lib/router-compat';
import { loginSchema, registerSchema } from '@/lib/validations/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, UseFormReturn } from 'react-hook-form';
import type { AuthMode } from '../types/auth-form.types';
import type { AuthFormData, AuthPageProps } from '../types/types';
import { useAuthProfileCheck } from './use-auth-profile-check';
import { useAuthSubmit } from './use-auth-submit';
import { useSavedEmail } from './use-saved-email';

interface UseAuthFormControllerResult {
  mode: AuthMode;
  form: UseFormReturn<AuthFormData>;
  apiErr: string;
  setApiErr: (err: string) => void;
  isFormBusy: boolean;
  isPending: boolean;
  throttle: ReturnType<typeof useAuthSubmit>['throttle'];
  submitGoogleToken: ReturnType<typeof useAuthSubmit>['submitGoogleToken'];
  handleSwitchMode: (newMode: AuthMode) => void;
  onSubmit: SubmitHandler<AuthFormData>;
}

export function useAuthFormController({
  initialMode = 'login',
  onSuccess,
}: AuthPageProps): UseAuthFormControllerResult {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const form = useForm<AuthFormData>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '', keepMe: false },
  });

  const { isCheckingProfile } = useAuthProfileCheck({ onSuccess, redirectTo });
  const { getSavedEmail, persistEmailPreference } = useSavedEmail({
    mode,
    setValue: form.setValue,
  });
  const { apiErr, setApiErr, isPending, throttle, submitCredentials, submitGoogleToken } =
    useAuthSubmit({ mode, onSuccess, redirectTo, persistEmailPreference });

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSwitchMode = (newMode: AuthMode): void => {
    setApiErr('');
    setMode(newMode);
    const saved = getSavedEmail();
    form.reset({
      email: newMode === 'login' && saved ? saved : '',
      password: '',
      confirmPassword: '',
      keepMe: newMode === 'login' && Boolean(saved),
    });
  };

  const onSubmit: SubmitHandler<AuthFormData> = async (values) => {
    await submitCredentials(values);
  };

  return {
    mode,
    form,
    apiErr,
    setApiErr,
    isFormBusy: isPending || isCheckingProfile,
    isPending,
    throttle,
    submitGoogleToken,
    handleSwitchMode,
    onSubmit,
  };
}
