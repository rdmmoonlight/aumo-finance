'use client';

import React from 'react';
import { lockedMessage } from '../hooks/use-login-throttle';
import type { AuthMode } from '../types/auth-form.types';

interface AuthStatusAlertProps {
  mode: AuthMode;
  isLocked: boolean;
  remainingSeconds: number;
  apiErr: string;
}

export function AuthStatusAlert({
  mode,
  isLocked,
  remainingSeconds,
  apiErr,
}: AuthStatusAlertProps): React.JSX.Element | null {
  if (mode === 'login' && isLocked) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-700">
        {lockedMessage(remainingSeconds)}
      </div>
    );
  }

  if (apiErr) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
        {apiErr}
      </div>
    );
  }

  return null;
}
