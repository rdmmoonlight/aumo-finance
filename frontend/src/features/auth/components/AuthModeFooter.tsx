'use client';

import React from 'react';
import type { AuthMode } from '../types/auth-form.types';

interface AuthModeFooterProps {
  mode: AuthMode;
  onSwitchMode: (newMode: AuthMode) => void;
}

export function AuthModeFooter({
  mode,
  onSwitchMode,
}: AuthModeFooterProps): React.JSX.Element {
  return (
    <div className="mt-5 text-center text-xs text-zinc-600">
      {mode === 'login' ? (
        <>
          Belum punya akun?{' '}
          <button
            type="button"
            onClick={() => onSwitchMode('register')}
            className="font-semibold underline"
          >
            Sign Up
          </button>
        </>
      ) : (
        <>
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={() => onSwitchMode('login')}
            className="font-semibold underline"
          >
            Sign In
          </button>
        </>
      )}
    </div>
  );
}
