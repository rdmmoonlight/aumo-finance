import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

type UpdateState = {
  status: 'idle' | 'checking' | 'up-to-date' | 'postponed' | 'installing' | 'error';
  message: string;
};

export default function AboutPage() {
  const [appVersion, setAppVersion] = useState<string>(
    import.meta.env.VITE_APP_VERSION || '0.1.0'
  );
  const [updateState, setUpdateState] = useState<UpdateState>({
    status: 'idle',
    message: 'Menunggu pemeriksaan pembaruan...',
  });

  const runCheckUpdate = useCallback(async (isCancelled?: () => boolean) => {
    const updaterApi =
      typeof window !== 'undefined' ? window.electronUpdater : undefined;

    if (!updaterApi?.checkForUpdates) {
      if (!isCancelled?.()) {
        setUpdateState({
          status: 'idle',
          message: 'Layanan auto-update Electron tidak tersedia di mode ini.',
        });
      }
      return;
    }

    if (!isCancelled?.()) {
      setUpdateState({
        status: 'checking',
        message: 'Memeriksa pembaruan...',
      });
    }

    try {
      const result = await updaterApi.checkForUpdates();
      if (isCancelled?.()) return;

      if (result?.status === 'up-to-date') {
        setUpdateState({
          status: 'up-to-date',
          message: result.message || 'Sudah menggunakan versi terbaru.',
        });
      } else if (result?.status === 'installing') {
        setUpdateState({
          status: 'installing',
          message: result.message || 'Memasang pembaruan...',
        });
      } else if (result?.status === 'postponed') {
        setUpdateState({
          status: 'postponed',
          message: result.message || 'Pembaruan ditunda.',
        });
      } else if (result?.status === 'error') {
        setUpdateState({
          status: 'error',
          message: result.message || 'Gagal memeriksa pembaruan.',
        });
      } else {
        setUpdateState({
          status: 'up-to-date',
          message: result?.message || 'Pemeriksaan pembaruan selesai.',
        });
      }
    } catch {
      if (!isCancelled?.()) {
        setUpdateState({
          status: 'error',
          message: 'Terjadi kesalahan saat menghubungi layanan update.',
        });
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const appApi = typeof window !== 'undefined' ? window.electronApp : undefined;
    if (appApi?.getVersion) {
      Promise.resolve(appApi.getVersion())
        .then((ver) => {
          if (!cancelled && ver) {
            setAppVersion(String(ver));
          }
        })
        .catch(() => {
          // Biarkan versi fallback tetap tampil
        });
    }

    runCheckUpdate(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [runCheckUpdate]);

  const isChecking = updateState.status === 'checking';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-xl shrink-0">
              A
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                About AumoFinance
              </h1>
              <p className="text-sm text-slate-400">
                Arsitektur Backend .NET &amp; Next.js Single Container
              </p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-mono text-slate-200 shrink-0">
            v{appVersion.replace(/^v/i, '')}
          </span>
        </div>

        <p className="text-slate-300 leading-relaxed mb-6">
          AumoFinance adalah platform keuangan yang menggabungkan kecepatan
          backend{' '}
          <span className="text-indigo-400 font-semibold">ASP.NET Core</span>,
          modul performa{' '}
          <span className="text-amber-400 font-semibold">Rust Axum (FFI)</span>,
          dan antarmuka modern{' '}
          <span className="text-sky-400 font-semibold">Next.js</span> dalam satu
          ekosistem terisolasi di Nginx &amp; Supervisord.
        </p>

        {/* Status Cek Update Otomatis Saat Halaman Dibuka */}
        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm">
            {isChecking ? (
              <RefreshCw className="h-4 w-4 text-sky-400 animate-spin shrink-0" />
            ) : updateState.status === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            ) : updateState.status === 'up-to-date' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <RefreshCw className="h-4 w-4 text-slate-400 shrink-0" />
            )}
            <span className="text-slate-200">{updateState.message}</span>
          </div>

          <button
            type="button"
            disabled={isChecking}
            onClick={() => runCheckUpdate()}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 transition shrink-0"
          >
            {isChecking ? 'Mengecek...' : 'Cek Ulang'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">
              Architecture
            </span>
            <span className="text-sm font-medium text-slate-200">
              Nginx Reverse Proxy
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-xs text-slate-400 block mb-1">
              API Documentation
            </span>
            <span className="text-sm font-medium text-emerald-400">
              Scalar OpenApi v1
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 border-t border-slate-800 pt-6">
          <a
            href="/reference/"
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-medium text-white"
          >
            Buka Scalar API Reference
          </a>
          <a
            href="/health"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-medium text-slate-300 border border-slate-700"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            Health Status
          </a>
        </div>
      </div>
    </main>
  );
}
