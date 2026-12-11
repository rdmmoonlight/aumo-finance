'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import AuthForm from './AuthForm';
import { GOOGLE_CLIENT_ID } from './auth.constants';
import type { AuthPageProps } from './types/types';

export default function LoginPage({
  initialMode = 'login',
  onSuccess,
}: AuthPageProps): React.JSX.Element {
  const content = <AuthForm initialMode={initialMode} onSuccess={onSuccess} />;
  if (onSuccess) return content; // dipake sebagai modal
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <main className="flex min-h-screen items-center justify-center p-4 bg-zinc-50">
        {content}
      </main>
    </GoogleOAuthProvider>
  );
}
