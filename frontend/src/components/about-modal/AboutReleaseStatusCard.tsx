import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

type AboutReleaseStatusCardProps = {
  version?: string;
  checking?: boolean;
  isError?: boolean;
  statusMessage?: string;
};

export function AboutReleaseStatusCard({
  version,
  checking = false,
  isError = false,
  statusMessage,
}: AboutReleaseStatusCardProps) {
  const appVersion = version ?? import.meta.env.VITE_APP_VERSION ?? '6.1.1';
  const defaultMessage = `Aumo Finance Web v${appVersion} — berjalan di peramban.`;
  const displayMessage = statusMessage ?? defaultMessage;

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 text-xs">
      <div className="flex items-center gap-2.5">
        {checking ? (
          <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-400" />
        ) : isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}

        <span className="text-slate-200">{displayMessage}</span>
      </div>
    </div>
  );
}
