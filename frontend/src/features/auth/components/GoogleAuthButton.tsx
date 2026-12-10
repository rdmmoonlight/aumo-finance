'use client';

import { useGoogleLogin } from '@react-oauth/google';
import React from 'react';
import { Button } from '@/components/ui/button';
import { GOOGLE_CLIENT_ID } from '../constants/auth.constants';
import type { GoogleAuthButtonProps } from '../types';
import { GoogleIcon } from './GoogleIcon';

export function GoogleAuthButton({
  isPending,
  onSuccessHandler,
  onError,
}: GoogleAuthButtonProps): React.JSX.Element {
  const googleLogin = useGoogleLogin({
    onSuccess: (res) => {
      if (res.access_token) onSuccessHandler(res.access_token);
      else onError('Gagal mendapatkan token dari Google.');
    },
    onError: () => onError('Autentikasi Google dibatalkan.'),
  });

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isPending}
      onClick={() => {
        if (!GOOGLE_CLIENT_ID) {
          onError('VITE_GOOGLE_CLIENT_ID belum diset');
          return;
        }
        googleLogin();
      }}
      className="h-11 w-full rounded-xl border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
    >
      <GoogleIcon className="mr-2 h-4 w-4" /> Continue with Google
    </Button>
  );
}
