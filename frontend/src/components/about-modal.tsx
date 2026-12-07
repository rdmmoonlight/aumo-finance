import { AlertCircle, CheckCircle2, Download, Loader2, RefreshCw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GithubReleaseCheckResult } from '../components/electron/electron-app';
import { fetchLatestElectronReleaseForWeb } from '../components/electron/electron-release';

type ElectronAboutModalProps = {
  open: boolean;
  onClose: () => void;
};

type ModalCheckState = {
  checking: boolean;
  result: GithubReleaseCheckResult | null;
};

type UpdateRunState = {
  updating: boolean;
  statusMessage: string | null;
  isError: boolean;
};

const WEB_VERSION = import.meta.env.VITE_APP_VERSION ?? '0.0.0';

export function AboutModal({ open, onClose }: ElectronAboutModalProps) {
  const isElectron =
    typeof window !== 'undefined' && Boolean(window.electronApp?.checkGithubRelease);

  const [version, setVersion] = useState<string>(isElectron ? '0.0.0' : WEB_VERSION);
  const versionRef = useRef(version);

  const [checkState, setCheckState] = useState<ModalCheckState>({
    checking: false,
    result: null,
  });

  const [updateState, setUpdateState] = useState<UpdateRunState>({
    updating: false,
    statusMessage: null,
    isError: false,
  });

  useEffect(() => {
    versionRef.current = version;
  }, [version]);

  const runCheck = useCallback(async (isCancelled?: () => boolean) => {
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
  }, []);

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

    runCheck(() => cancelled);

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);

    return () => {
      cancelled = true;
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose, runCheck]);

  if (!open) return null;

  const { checking, result } = checkState;
  const { updating, statusMessage, isError } = updateState;
  const hasUpdate = !checking && result?.status === 'update-available';
  const displayMessage = checking
    ? isElectron
      ? 'Memeriksa rilis terbaru di GitHub...'
      : 'Memeriksa versi Desktop terbaru di GitHub...'
    : (statusMessage ?? result?.message ?? 'Siap memeriksa rilis.');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="electron-about-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              A
            </div>
            <div>
              <h2 id="electron-about-title" className="text-lg font-semibold leading-tight">
                {isElectron ? 'Aumo Finance Desktop' : 'Aumo Finance'}
              </h2>
              <p className="mt-0.5 font-mono text-xs text-slate-400">
                {isElectron ? 'Versi' : 'Versi Web'} {version.replace(/^v/i, '')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 text-xs">
          <div className="flex items-center gap-2.5">
            {checking ? (
              <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-400" />
            ) : updating ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-400" />
            ) : result?.status === 'error' || isError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : result?.status === 'update-available' ? (
              <Download className="h-4 w-4 shrink-0 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}

            <span className="text-slate-200">{displayMessage}</span>
          </div>

          {hasUpdate && (
            <div className="mt-3 flex justify-end">
              {isElectron ? (
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleElectronUpdate}
                  className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {updating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Memperbarui...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>Update Aplikasi</span>
                    </>
                  )}
                </button>
              ) : (
                result.releaseUrl && (
                  <a
                    href={result.releaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh Versi Desktop</span>
                  </a>
                )
              )}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
          <span className="text-slate-400">Sumber rilis: GitHub Releases</span>
          <button
            type="button"
            disabled={checking || updating}
            onClick={() => runCheck()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Mengecek...' : 'Cek Ulang'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
