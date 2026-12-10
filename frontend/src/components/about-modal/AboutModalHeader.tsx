import { X } from 'lucide-react';

type AboutModalHeaderProps = {
  isElectron: boolean;
  version: string;
  onClose: () => void;
};

export function AboutModalHeader({ isElectron, version, onClose }: AboutModalHeaderProps) {
  return (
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
  );
}
