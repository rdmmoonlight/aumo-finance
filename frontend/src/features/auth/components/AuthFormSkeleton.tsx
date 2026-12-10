'use client';

import React from 'react';

export function AuthFormSkeleton(): React.JSX.Element {
  return (
    <div className="flex h-80 w-full max-w-sm animate-pulse items-center justify-center rounded-2xl border bg-white p-6">
      <p className="text-sm text-zinc-400">Loading workspace...</p>
    </div>
  );
}
