import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertCircle, Download, X } from 'lucide-react';
import pkg from '../package.json'; // sesuaikan path relatif ke package.json jika perlu
import type { GithubReleaseCheckResult } from './electron/electron-app';

type ElectronAboutModalProps = {
  open: boolean;
  onClose: () => void;
};

type ModalCheckState = {
  checking: boolean;
  result: GithubReleaseCheckResult | null;
};

type GithubReleaseItem = {
  draft?: boolean;
  prerelease?: boolean;
  tag_name?: string;
  html_url?: string;
};

const GITHUB_OWNER = 'rdmmoonlight';
const GITHUB_REPO = 'aumo-finance';
const WEB_VERSION = pkg.version;

async function fetchLatestElectronReleaseForWeb(
  webVersion: string
): Promise<GithubReleaseCheckResult> {
  const defaultReleasesUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: HTTP ${response.status}`);
    }

    const releases: unknown = await response.json();
    if (!Array.isArray(releases)) {
      throw new Error('Format respons rilis tidak valid.');
    }

    const latestElRelease =
      (releases as GithubReleaseItem[]).find(
        (rel) =>
          rel &&
          !rel.draft &&
          !rel.prerelease &&
          typeof rel.tag_name === 'string' &&
          rel.tag_name.endsWith('.EL')
      ) || null;

    if (!latestElRelease || !latestElRelease.tag_name) {
      return {
        status: 'up-to-date',
        currentVersion: webVersion,
        latestVersion: null,
        releaseUrl: defaultReleasesUrl,
        message: 'Belum ada rilis versi Desktop (.EL) di GitHub Releases.',
      };
    }

    const latestVersion = String(latestElRelease.tag_name).trim();
    const releaseUrl = latestElRelease.html_url || defaultReleasesUrl;

    return {
      status: 'update-available',
      currentVersion: webVersion,
      latestVersion,
      releaseUrl,
      message: `Versi Desktop terbaru: ${latestVersion}`,
    };
  } catch (err) {
    return {
      status: 'error',
      currentVersion: webVersion,
      latestVersion: null,
      releaseUrl: null,
      message:
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memeriksa rilis Desktop di GitHub.',
    };
  }
}

export function AboutModal({ open, onClose }: ElectronAboutModalProps) {
  const isElectron =
    typeof window !== 'undefined' && Boolean(window.electronApp?.checkGithubRelease);

  const [version, setVersion] = useState<string>(isElectron ? '0.0.0' : WEB_VERSION);
  const versionRef = useRef(version);
  versionRef.current = version;

  const [checkState, setCheckState] = useState<ModalCheckState>({
    checking: false,
    result: null,
  });

  const runCheck = useCallback(async (isCancelled?: () => boolean) => {
    const api = typeof window !== 'undefined' ? window.electronApp : undefined;

    if (!isCancelled?.()) {
      setCheckState((prev) => ({ ...prev, checking: true }));
    }

    // Mode Web: cukup cek info rilis versi Electron terbaru di GitHub
    if (!api?.checkGithubRelease) {
      const webRes = await fetchLatestElectronReleaseForWeb(versionRef.current);
      if (isCancelled?.()) return;
      setCheckState({ checking: false, result: webRes });
      return;
    }

    // Mode Electron: cek pembaruan aplikasi desktop via IPC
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
            ) : result?.status === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : result?.status === 'update-available' ? (
              <Download className="h-4 w-4 shrink-0 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}

            <span className="text-slate-200">
              {checking
                ? isElectron
                  ? 'Memeriksa rilis terbaru di GitHub...'
                  : 'Memeriksa versi Desktop terbaru di GitHub...'
                : result?.message ?? 'Siap memeriksa rilis.'}
            </span>
          </div>

          {!checking && result?.status === 'update-available' && result.releaseUrl && (
            <div className="mt-3 flex justify-end">
              <a
                href={result.releaseUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                <Download className="h-3.5 w-3.5" />
                {isElectron ? 'Unduh di GitHub Releases' : 'Unduh Versi Desktop'}
              </a>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
          <span className="text-slate-400">Sumber rilis: GitHub Releases</span>
          <button
            type="button"
            disabled={checking}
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
