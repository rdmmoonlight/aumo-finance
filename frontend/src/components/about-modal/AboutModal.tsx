import { RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { AboutModalHeader } from './AboutModalHeader';
import { AboutReleaseStatusCard } from './AboutReleaseStatusCard';
import type { ElectronAboutModalProps } from './about-modal.types';
import { getIsElectronRuntime, useAppVersion } from './use-app-version';
import { useReleaseUpdater } from './use-release-updater';

export function AboutModal({ open, onClose }: ElectronAboutModalProps) {
  const isElectron = getIsElectronRuntime();
  const { version, versionRef } = useAppVersion(open, isElectron);
  const { checkState, updateState, runCheck, handleElectronUpdate } =
    useReleaseUpdater(versionRef);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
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
  const hasError = result?.status === 'error' || isError;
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
        <AboutModalHeader isElectron={isElectron} version={version} onClose={onClose} />

        <AboutReleaseStatusCard
          isElectron={isElectron}
          checking={checking}
          updating={updating}
          isError={hasError}
          displayMessage={displayMessage}
          hasUpdate={hasUpdate}
          releaseUrl={result?.releaseUrl}
          onUpdateClick={handleElectronUpdate}
        />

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
