// src/components/electron-titlebar.tsx
import { useEffect, useRef, useState } from 'react';
import {
  Minus,
  Square,
  Copy,
  X,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  Settings,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

type UpdateNotice = {
  type: 'info' | 'success' | 'error';
  text: string;
} | null;

export function ElectronTitlebar() {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateNotice, setUpdateNotice] = useState<UpdateNotice>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const api = typeof window !== 'undefined' ? window.electronWindow : undefined;
  const updaterApi = typeof window !== 'undefined' ? window.electronUpdater : undefined;

  useEffect(() => {
    if (!api) return;

    api.isMaximized().then(setIsMaximized);
    const unsubscribe = api.onMaximizedChange(setIsMaximized);
    return unsubscribe;
  }, [api]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  // Jangan render apa pun jika dibuka lewat browser web biasa
  if (!api) return null;

  const handleManualCheckUpdate = async () => {
    if (!updaterApi?.checkForUpdates || isCheckingUpdate) return;

    setIsCheckingUpdate(true);
    setUpdateNotice({ type: 'info', text: 'Memeriksa pembaruan...' });

    try {
      const result = await updaterApi.checkForUpdates();

      if (result?.status === 'up-to-date') {
        setUpdateNotice({
          type: 'success',
          text: result.message || 'Sudah menggunakan versi terbaru.',
        });
      } else if (result?.status === 'error') {
        setUpdateNotice({
          type: 'error',
          text: result.message || 'Gagal memeriksa pembaruan.',
        });
      } else if (result?.status === 'postponed') {
        setUpdateNotice({
          type: 'info',
          text: result.message || 'Pembaruan ditunda.',
        });
      } else if (result?.status === 'installing') {
        setUpdateNotice({
          type: 'info',
          text: result.message || 'Memasang pembaruan...',
        });
      }
    } catch {
      setUpdateNotice({
        type: 'error',
        text: 'Terjadi kesalahan saat menghubungi layanan update.',
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  return (
    <header
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      className="sticky top-0 z-50 flex h-9 w-full select-none items-center justify-between border-b bg-background/95 px-2 text-xs backdrop-blur supports-backdrop-filter:bg-background/80"
    >
      {/* Kiri: Ikon Aplikasi, Judul, & Navigasi Cepat */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-2 px-1.5 font-semibold tracking-tight text-foreground">
          <span className="flex h-4 w-4 items-center justify-center rounded-lg bg-primary text-[10px] font-bold text-primary-foreground">
            A
          </span>
          <span>Aumo Finance</span>
        </div>

        <Separator orientation="vertical" className="mx-1 h-4" />

        {/* Tombol Navigasi Desktop & Menu Setting */}
        <div
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          className="flex items-center gap-0.5"
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => navigate(-1)}
            title="Kembali"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => navigate(1)}
            title="Maju"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => window.location.reload()}
            title="Muat Ulang"
          >
            <RotateCw className="h-3 w-3" />
          </Button>

          <Separator orientation="vertical" className="mx-1 h-4" />

          {/* Dropdown Menu Setting > Cek Update */}
          <div ref={menuRef} className="relative">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 gap-1 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Setting</span>
            </Button>

            {isMenuOpen && (
              <div
                role="menu"
                className="absolute left-0 top-7 z-50 w-64 rounded-md border bg-popover p-1.5 text-popover-foreground shadow-md"
              >
                <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                  Pengaturan Aplikasi
                </div>

                <button
                  type="button"
                  role="menuitem"
                  disabled={isCheckingUpdate || !updaterApi?.checkForUpdates}
                  onClick={handleManualCheckUpdate}
                  className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="flex items-center gap-2">
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`}
                    />
                    <span>{isCheckingUpdate ? 'Mengecek Update...' : 'Cek Update'}</span>
                  </span>
                  <span className="text-[10px] text-muted-foreground">Manual</span>
                </button>

                {updateNotice && (
                  <div
                    className={`mt-1.5 flex items-start gap-1.5 rounded-sm border px-2 py-1.5 text-[11px] leading-snug ${
                      updateNotice.type === 'error'
                        ? 'border-destructive/40 bg-destructive/10 text-destructive'
                        : updateNotice.type === 'success'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'border-border bg-muted/60 text-muted-foreground'
                    }`}
                  >
                    {updateNotice.type === 'error' ? (
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : updateNotice.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin" />
                    )}
                    <span>{updateNotice.text}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tengah: Area Drag Kosong */}
      <div className="flex-1" />

      {/* Kanan: Tombol Kontrol Jendela Gaya Windows (Minimize, Maximize/Restore, Close) */}
      <div
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="-mr-2 flex h-full items-center"
      >
        <button
          type="button"
          onClick={() => api.minimize()}
          aria-label="Minimize"
          className="inline-flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => api.toggleMaximize()}
          aria-label={isMaximized ? 'Restore' : 'Maximize'}
          className="inline-flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {isMaximized ? <Copy className="h-3 w-3 rotate-90" /> : <Square className="h-3 w-3" />}
        </button>

        <button
          type="button"
          onClick={() => api.close()}
          aria-label="Close"
          className="inline-flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-[#e81123] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
