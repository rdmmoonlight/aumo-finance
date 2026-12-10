'use client';

import React, { useState } from 'react';
import { FieldError, UseFormRegisterReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AuthPasswordFieldProps {
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
}

export function AuthPasswordField({
  label,
  registration,
  error,
}: AuthPasswordFieldProps): React.JSX.Element {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between">
        <Label className="text-xs font-semibold uppercase">{label}</Label>
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="text-xs text-zinc-600"
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>
      <Input
        {...registration}
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        className="h-11 rounded-xl bg-zinc-50"
      />
      {error && <p className="text-xs text-red-600">{error.message}</p>}
    </div>
  );
}
