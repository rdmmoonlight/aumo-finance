import type { CSSProperties } from 'react';
import { Button, Divider } from '@fluentui/react-components';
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
  Info,
} from 'lucide-react';
import { useElectronTitlebar } from './use-electron-titlebar';
import { ElectronAboutModal } from './electron-about-modal';

const dragRegionStyle = { WebkitAppRegion: 'drag' } as CSSProperties;
const noDragRegionStyle = { WebkitAppRegion: 'no-drag' } as CSSProperties;

export function ElectronTitlebar() {
  const {
    isElectron,
    canCheckUpdate,
    isMaximized,
    isMenuOpen,
    isAboutOpen,
    isCheckingUpdate,
    updateNotice,
    menuRef,
    toggleMenu,
    goBack,
    goForward,
    reloadPage,
    openAbout,
    closeAbout,
    minimizeWindow,
    toggleMaximizeWindow,
    closeWindow,
    handleManualCheckUpdate,
  } = useElectronTitlebar();

  // Jangan render apa pun jika dibuka lewat browser web biasa
  if (!isElectron) return null;

  return (
    <>
      <header
        style={dragRegionStyle}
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

          <Divider vertical className="mx-1 h-4" />

          {/* Tombol Navigasi Desktop & Menu Setting */}
          <div style={noDragRegionStyle} className="flex items-center gap-0.5">
            <Button
              appearance="subtle"
              size="small"
              icon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={goBack}
              title="Kembali"
              aria-label="Kembali"
              className="min-w-6 h-6 px-1 text-muted-foreground hover:text-foreground"
            />
            <Button
              appearance="subtle"
              size="small"
              icon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={goForward}
              title="Maju"
              aria-label="Maju"
              className="min-w-6 h-6 px-1 text-muted-foreground hover:text-foreground"
            />
            <Button
              appearance="subtle"
              size="small"
              icon={<RotateCw className="h-3 w-3" />}
              onClick={reloadPage}
              title="Muat Ulang"
              aria-label="Muat Ulang"
              className="min-w-6 h-6 px-1 text-muted-foreground hover:text-foreground"
            />

            <Divider vertical className="mx-1 h-4" />

            {/* Dropdown Menu Setting > Cek Update & About */}
            <div ref={menuRef} className="relative">
              <Button
                type="button"
                appearance="subtle"
                size="small"
                icon={<Settings className="h-3.5 w-3.5" />}
                onClick={toggleMenu}
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                className="h-6 gap-1 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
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

                  <Button
                    type="button"
                    appearance="subtle"
                    size="small"
                    role="menuitem"
                    disabled={isCheckingUpdate || !canCheckUpdate}
                    onClick={handleManualCheckUpdate}
                    className="flex h-auto w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs font-normal"
                  >
                    <span className="flex items-center gap-2">
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`}
                      />
                      <span>{isCheckingUpdate ? 'Mengecek Update...' : 'Cek Update'}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground">Manual</span>
                  </Button>

                  <Divider className="my-1" />

                  <Button
                    type="button"
                    appearance="subtle"
                    size="small"
                    role="menuitem"
                    onClick={openAbout}
                    className="flex h-auto w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs font-normal"
                  >
                    <span className="flex items-center gap-2">
                      <Info className="h-3.5 w-3.5" />
                      <span>About</span>
                    </span>
                  </Button>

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
        <div style={noDragRegionStyle} className="-mr-2 flex h-full items-center">
          <Button
            type="button"
            appearance="subtle"
            onClick={minimizeWindow}
            aria-label="Minimize"
            className="h-full min-w-11 rounded-none px-0 text-muted-foreground hover:bg-accent hover:text-foreground"
            icon={<Minus className="h-3.5 w-3.5" />}
          />

          <Button
            type="button"
            appearance="subtle"
            onClick={toggleMaximizeWindow}
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
            className="h-full min-w-11 rounded-none px-0 text-muted-foreground hover:bg-accent hover:text-foreground"
            icon={
              isMaximized ? <Copy className="h-3 w-3 rotate-90" /> : <Square className="h-3 w-3" />
            }
          />

          <Button
            type="button"
            appearance="subtle"
            onClick={closeWindow}
            aria-label="Close"
            className="h-full min-w-11 rounded-none px-0 text-muted-foreground hover:bg-[#e81123] hover:text-white"
            icon={<X className="h-4 w-4" />}
          />
        </div>
      </header>

      <ElectronAboutModal open={isAboutOpen} onClose={closeAbout} />
    </>
  );
}
