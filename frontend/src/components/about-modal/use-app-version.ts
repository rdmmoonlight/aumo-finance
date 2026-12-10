import { useEffect, useRef, useState } from 'react';

const WEB_VERSION = import.meta.env.VITE_APP_VERSION ?? '0.0.0';

export function getIsElectronRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.electronApp?.checkGithubRelease);
}

export function useAppVersion(open: boolean, isElectron: boolean) {
  const [version, setVersion] = useState<string>(isElectron ? '0.0.0' : WEB_VERSION);
  const versionRef = useRef(version);

  useEffect(() => {
    versionRef.current = version;
  }, [version]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const api = typeof window !== 'undefined' ? window.electronApp : undefined;

    if (api?.getVersion) {
      Promise.resolve(api.getVersion())
        .then((v) => {
          if (!cancelled && v) setVersion(String(v));
        })
        .catch(() => {});
    } else {
      setVersion(WEB_VERSION);
    }

    return () => {
      cancelled = true;
    };
  }, [open]);

  return { version, versionRef };
}
