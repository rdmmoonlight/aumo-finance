import type { MutableRefObject } from 'react';
import { useCallback, useState } from 'react';
import { fetchLatestElectronReleaseForWeb } from '../electron/electron-release';
import type { ModalCheckState, UpdateRunState } from './about-modal.types';

export function useReleaseUpdater(versionRef: MutableRefObject<string>) {
  const [checkState, setCheckState] = useState<ModalCheckState>({
    checking: false,
    result: null,
  });

  const [updateState, setUpdateState] = useState<UpdateRunState>({
    updating: false,
    statusMessage: null,
    isError: false,
  });

  const resetUpdateState = useCallback(() => {
    setUpdateState({ updating: false, statusMessage: null, isError: false });
  }, []);

  const runCheck = useCallback(
    async (isCancelled?: () => boolean) => {
      const api = typeof window !== 'undefined' ? window.electronApp : undefined;

      if (!isCancelled?.()) {
        setCheckState((prev) => ({ ...prev, checking: true }));
        setUpdateState({ updating: false, statusMessage: null, isError: false });
      }

      if (!api?.checkGithubRelease) {
        const webRes = await fetchLatestElectronReleaseForWeb(versionRef.current);
        if (isCancelled?.()) return;
        setCheckState({ checking: false, result: webRes });
        return;
      }

      try {
        const res = await api.checkGithubRelease();
        if (isCancelled?.()) return;
        setCheckState({ checking: false, result: res });
      } catch {
        if (isCancelled?.()) return;
        setCheckState({
          checking: false,
          result: {
            status: 'error',
            currentVersion: versionRef.current,
            latestVersion: null,
            releaseUrl: null,
            message: 'Terjadi kesalahan saat memeriksa rilis GitHub.',
          },
        });
      }
    },
    [versionRef]
  );

  const handleElectronUpdate = useCallback(async () => {
    if (updateState.updating) return;

    const updater = typeof window !== 'undefined' ? window.electronUpdater : undefined;
    if (!updater?.checkForUpdates) {
      setUpdateState({
        updating: false,
        statusMessage: 'Layanan pembaruan Electron tidak tersedia.',
        isError: true,
      });
      return;
    }

    setUpdateState({
      updating: true,
      statusMessage: 'Mengunduh dan menyiapkan pembaruan aplikasi...',
      isError: false,
    });

    try {
      const res = await updater.checkForUpdates();
      const isErr = res?.status === 'error';
      setUpdateState({
        updating: false,
        statusMessage:
          res?.message ??
          (isErr ? 'Gagal menjalankan pembaruan aplikasi.' : 'Proses pembaruan selesai.'),
        isError: isErr,
      });
    } catch (err) {
      setUpdateState({
        updating: false,
        statusMessage:
          err instanceof Error && err.message
            ? err.message
            : 'Terjadi kesalahan saat memperbarui aplikasi.',
        isError: true,
      });
    }
  }, [updateState.updating]);

  return {
    checkState,
    updateState,
    runCheck,
    handleElectronUpdate,
    resetUpdateState,
  };
}
