'use client';

import React, { Suspense } from 'react';
import { AuthFormContent } from './components/AuthFormContent';
import { AuthFormSkeleton } from './components/AuthFormSkeleton';
import type { AuthPageProps } from './types/types';

export default function AuthForm(props: AuthPageProps): React.JSX.Element {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <AuthFormContent {...props} />
    </Suspense>
  );
}
