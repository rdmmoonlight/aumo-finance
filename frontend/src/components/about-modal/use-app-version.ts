import { useEffect, useRef, useState } from 'react';

const WEB_VERSION = import.meta.env.VITE_APP_VERSION ?? '6.1.1';

export function useAppVersion(open: boolean) {
  const [version, setVersion] = useState<string>(WEB_VERSION);
  const versionRef = useRef<string>(version);

  useEffect(() => {
    versionRef.current = version;
  }, [version]);

  useEffect(() => {
    if (!open) return;
    setVersion(WEB_VERSION);
  }, [open]);

  return { version, versionRef };
}
