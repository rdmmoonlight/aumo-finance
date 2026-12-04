import { Button, Divider } from '@fluentui/react-components';
import { ArrowLeft, ArrowRight, Copy, Minus, RotateCw, Square, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ElectronAboutModal } from './electron-about-modal';
import { ElectronTitlebarSettingsMenu } from './electron-titlebar-settings-menu';
import { useElectronTitlebar } from './use-electron-titlebar';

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
            <ElectronTitlebarSettingsMenu
              menuRef={menuRef}
              isMenuOpen={isMenuOpen}
              isCheckingUpdate={isCheckingUpdate}
              canCheckUpdate={canCheckUpdate}
              updateNotice={updateNotice}
              toggleMenu={toggleMenu}
              handleManualCheckUpdate={handleManualCheckUpdate}
              openAbout={openAbout}
            />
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
