'use client';

import { useSearchParams } from '@/lib/router-compat';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { Suspense, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginSchema, registerSchema } from '@/lib/validations/auth';
import { AuthFormHeader } from './components/AuthFormHeader';
import { AuthFormSkeleton } from './components/AuthFormSkeleton';
import { AuthLoginExtras } from './components/AuthLoginExtras';
import { AuthModeFooter } from './components/AuthModeFooter';
import { AuthPasswordField } from './components/AuthPasswordField';
import { AuthStatusAlert } from './components/AuthStatusAlert';
import { GoogleAuthButton } from './components/GoogleAuthButton';
import { useAuthProfileCheck } from './hooks/use-auth-profile-check';
import { useAuthSubmit } from './hooks/use-auth-submit';
import { useSavedEmail } from './hooks/use-saved-email';
import type { AuthFormData, AuthPageProps } from './types';
import type { AuthMode } from './types/auth-form.types';

function AuthFormInner({ initialMode = 'login', onSuccess }: AuthPageProps): React.JSX.Element {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  const [mode, setMode] = useState<AuthMode>(initialMode);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AuthFormData>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      keepMe: false,
    },
  });

  const keepMeValue = watch('keepMe');

  const { isCheckingProfile } = useAuthProfileCheck({ onSuccess, redirectTo });
  const { getSavedEmail, persistEmailPreference } = useSavedEmail({ mode, setValue });
  const {
    apiErr,
    setApiErr,
    isPending,
    throttle,
    submitCredentials,
    submitGoogleToken,
  } = useAuthSubmit({
    mode,
    onSuccess,
    redirectTo,
    persistEmailPreference,
  });

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSwitchMode = (newMode: AuthMode): void => {
    setApiErr('');
    setMode(newMode);
    const saved = getSavedEmail();
    reset({
      email: newMode === 'login' && saved ? saved : '',
      password: '',
      confirmPassword: '',
      keepMe: newMode === 'login' && !!saved,
    });
  };

  const onSubmit: SubmitHandler<AuthFormData> = async (values) => {
    await submitCredentials(values);
  };

  const isFormBusy = isPending || isCheckingProfile;

  return (
    <div className="light w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 text-black shadow-sm">
      <AuthFormHeader mode={mode} />

      <div className="space-y-4">
        <GoogleAuthButton
          isPending={isFormBusy}
          onSuccessHandler={submitGoogleToken}
          onError={setApiErr}
        />
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-zinc-200" />
          <span className="absolute bg-white px-2 font-mono text-xs uppercase text-zinc-400">
            OR
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase">Email</Label>
          <Input
            {...register('email')}
            placeholder="nama@email.com"
            className="h-11 rounded-xl bg-zinc-50"
          />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <AuthPasswordField
          label="Password"
          registration={register('password')}
          error={errors.password}
        />

        {mode === 'register' && (
          <AuthPasswordField
            label="Confirm Password"
            registration={register('confirmPassword')}
            error={errors.confirmPassword}
          />
        )}

        {mode === 'login' && (
          <AuthLoginExtras
            keepMe={Boolean(keepMeValue)}
            onKeepMeChange={(checked) => setValue('keepMe', checked)}
          />
        )}

        <AuthStatusAlert
          mode={mode}
          isLocked={throttle.isLocked}
          remainingSeconds={throttle.remainingSeconds}
          apiErr={apiErr}
        />

        <Button
          type="submit"
          disabled={isFormBusy || (mode === 'login' && throttle.isLocked)}
          className="h-11 w-full rounded-xl bg-black text-white hover:bg-zinc-800"
        >
          {isPending
            ? 'Processing...'
            : mode === 'login'
              ? throttle.isLocked
                ? `Coba lagi dalam ${throttle.remainingSeconds} dtk`
                : 'Sign In'
              : 'Create Account'}
        </Button>
      </form>

      <AuthModeFooter mode={mode} onSwitchMode={handleSwitchMode} />
    </div>
  );
}

export default function AuthForm(props: AuthPageProps): React.JSX.Element {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <AuthFormInner {...props} />
    </Suspense>
  );
}
