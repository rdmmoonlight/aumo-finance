import { RefreshCw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AboutModalHeader } from './AboutModalHeader';
import { AboutReleaseStatusCard } from './AboutReleaseStatusCard';
import type { AboutModalProps } from './about-modal.types';
import { useWebVersionInfo } from './use-release-updater';

export function AboutModal({ open, onClose }: AboutModalProps) {
  const version = import.meta.env.VITE_APP_VERSION ?? '6.1.1';
  const versionRef = useRef(version);
  versionRef.current = version;

  const { statusState, refreshVersionInfo } = useWebVersionInfo(versionRef);

  useEffect(() => {
    if (!open) return;

    refreshVersionInfo();

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose, refreshVersionInfo]);

  if (!open) return null;

  const { checking = false, statusMessage, isError = false } = statusState;
  const displayMessage = checking
    ? 'Memuat informasi versi web...'
    : (statusMessage ?? `Aumo Finance Web v${version} — berjalan di peramban.`);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-2xl"
      >
        <AboutModalHeader version={version} onClose={onClose} />

        <AboutReleaseStatusCard
          version={version}
          checking={checking}
          isError={isError}
          statusMessage={displayMessage}
        />

        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
          <span className="text-slate-400">Edisi: Aplikasi Web</span>
          <button
            type="button"
            disabled={checking}
            onClick={() => refreshVersionInfo()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Memuat...' : 'Muat Ulang Info'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
