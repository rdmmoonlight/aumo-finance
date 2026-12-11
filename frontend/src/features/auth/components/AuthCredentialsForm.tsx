'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import React from 'react';
import { SubmitHandler, UseFormReturn } from 'react-hook-form';
import type { AuthMode } from '../types/auth-form.types';
import type { AuthFormData } from '../types/types';
import { AuthLoginExtras } from './AuthLoginExtras';
import { AuthPasswordField } from './AuthPasswordField';
import { AuthStatusAlert } from './AuthStatusAlert';

interface AuthCredentialsFormProps {
  mode: AuthMode;
  form: UseFormReturn<AuthFormData>;
  apiErr: string;
  isFormBusy: boolean;
  isPending: boolean;
  isLocked: boolean;
  remainingSeconds: number;
  onSubmit: SubmitHandler<AuthFormData>;
}

export function AuthCredentialsForm({
  mode,
  form,
  apiErr,
  isFormBusy,
  isPending,
  isLocked,
  remainingSeconds,
  onSubmit,
}: AuthCredentialsFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const keepMeValue = watch('keepMe');
  const submitLabel = isPending
    ? 'Processing...'
    : mode === 'login'
      ? isLocked
        ? `Coba lagi dalam ${remainingSeconds} dtk`
        : 'Sign In'
      : 'Create Account';

  return (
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
        isLocked={isLocked}
        remainingSeconds={remainingSeconds}
        apiErr={apiErr}
      />

      <Button
        type="submit"
        disabled={isFormBusy || (mode === 'login' && isLocked)}
        className="h-11 w-full rounded-xl bg-black text-white hover:bg-zinc-800"
      >
        {submitLabel}
      </Button>
    </form>
  );
}
