'use client';

import React from 'react';
import { useAuthFormController } from '../hooks/use-auth-form-controller';
import type { AuthPageProps } from '../types/types';
import { AuthCredentialsForm } from './AuthCredentialsForm';
import { AuthFormHeader } from './AuthFormHeader';
import { AuthModeFooter } from './AuthModeFooter';
import { GoogleAuthButton } from './GoogleAuthButton';

export function AuthFormContent(props: AuthPageProps): React.JSX.Element {
  const {
    mode,
    form,
    apiErr,
    setApiErr,
    isFormBusy,
    isPending,
    throttle,
    submitGoogleToken,
    handleSwitchMode,
    onSubmit,
  } = useAuthFormController(props);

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

      <AuthCredentialsForm
        mode={mode}
        form={form}
        apiErr={apiErr}
        isFormBusy={isFormBusy}
        isPending={isPending}
        isLocked={throttle.isLocked}
        remainingSeconds={throttle.remainingSeconds}
        onSubmit={onSubmit}
      />

      <AuthModeFooter mode={mode} onSwitchMode={handleSwitchMode} />
    </div>
  );
}
