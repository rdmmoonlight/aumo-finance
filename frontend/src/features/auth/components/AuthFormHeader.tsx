'use client';

import React from 'react';
import type { AuthMode } from '../types/auth-form.types';

interface AuthFormHeaderProps {
  mode: AuthMode;
}

export function AuthFormHeader({ mode }: AuthFormHeaderProps): React.JSX.Element {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold tracking-tight">
        {mode === 'login' ? 'Sign in' : 'Create account'}
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        {mode === 'login' ? 'Masuk ke workspace kamu.' : 'Daftar untuk membuat workspace baru.'}
      </p>
    </div>
  );
}
