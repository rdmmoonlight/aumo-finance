import { Button, Divider } from '@fluentui/react-components';
import { AlertCircle, CheckCircle2, Info, RefreshCw, Settings } from 'lucide-react';
import { useElectronTitlebar } from './use-electron-titlebar';

type ElectronTitlebarState = ReturnType<typeof useElectronTitlebar>;

interface ElectronTitlebarSettingsMenuProps {
  menuRef: ElectronTitlebarState['menuRef'];
  isMenuOpen: ElectronTitlebarState['isMenuOpen'];
  isCheckingUpdate: ElectronTitlebarState['isCheckingUpdate'];
  canCheckUpdate: ElectronTitlebarState['canCheckUpdate'];
  updateNotice: ElectronTitlebarState['updateNotice'];
  toggleMenu: ElectronTitlebarState['toggleMenu'];
  handleManualCheckUpdate: ElectronTitlebarState['handleManualCheckUpdate'];
  openAbout: ElectronTitlebarState['openAbout'];
}

export function ElectronTitlebarSettingsMenu({
  menuRef,
  isMenuOpen,
  isCheckingUpdate,
  canCheckUpdate,
  updateNotice,
  toggleMenu,
  handleManualCheckUpdate,
  openAbout,
}: ElectronTitlebarSettingsMenuProps) {
  return (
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
          <div className="px-2 py-1 text-label-small font-medium text-muted-foreground">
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
              <RefreshCw className={`h-3.5 w-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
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
              className={`mt-1.5 flex items-start gap-1.5 rounded-sm border px-2 py-1.5 text-label-small leading-snug ${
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
  );
}
