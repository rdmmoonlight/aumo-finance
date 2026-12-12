import type { MutableRefObject } from 'react';
import { useCallback, useState } from 'react';
import type { AboutStatusState } from './about-modal.types';

export function useWebVersionInfo(versionRef: MutableRefObject<string>) {
  const [statusState, setStatusState] = useState<AboutStatusState>({
    checking: false,
    statusMessage: null,
    isError: false,
  });

  const resetStatusState = useCallback(() => {
    setStatusState({
      checking: false,
      statusMessage: null,
      isError: false,
    });
  }, []);

  const refreshVersionInfo = useCallback(async () => {
    setStatusState({
      checking: true,
      statusMessage: null,
      isError: false,
    });

    const version = versionRef.current || import.meta.env.VITE_APP_VERSION || '6.1.1';

    setStatusState({
      checking: false,
      statusMessage: `Aumo Finance Web v${version} — berjalan di peramban.`,
      isError: false,
    });
  }, [versionRef]);

  return {
    statusState,
    refreshVersionInfo,
    resetStatusState,
  };
}
