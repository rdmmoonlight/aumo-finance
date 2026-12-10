import { AlertCircle, CheckCircle2, Download, Loader2, RefreshCw } from 'lucide-react';
import type { GithubReleaseCheckResult } from '../components/electron/electron-app';

type AboutReleaseStatusCardProps = {
  isElectron: boolean;
  checking: boolean;
  updating: boolean;
  isError: boolean;
  displayMessage: string;
  hasUpdate: boolean;
  releaseUrl: GithubReleaseCheckResult['releaseUrl'] | undefined;
  onUpdateClick: () => void;
};

export function AboutReleaseStatusCard({
  isElectron,
  checking,
  updating,
  isError,
  displayMessage,
  hasUpdate,
  releaseUrl,
  onUpdateClick,
}: AboutReleaseStatusCardProps) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 text-xs">
      <div className="flex items-center gap-2.5">
        {checking ? (
          <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-400" />
        ) : updating ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-400" />
        ) : isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
        ) : hasUpdate ? (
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
              onClick={onUpdateClick}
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
            releaseUrl && (
              <a
                href={releaseUrl}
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
  );
}
