import { Button } from '@fluentui/react-components';
import { Info, Settings } from 'lucide-react';
import { useElectronTitlebar } from './use-electron-titlebar';

type ElectronTitlebarState = ReturnType<typeof useElectronTitlebar>;

interface ElectronTitlebarSettingsMenuProps {
  menuRef: ElectronTitlebarState['menuRef'];
  isMenuOpen: ElectronTitlebarState['isMenuOpen'];
  toggleMenu: ElectronTitlebarState['toggleMenu'];
  openAbout: ElectronTitlebarState['openAbout'];
}

export function ElectronTitlebarSettingsMenu({
  menuRef,
  isMenuOpen,
  toggleMenu,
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
            onClick={openAbout}
            className="flex h-auto w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs font-normal"
          >
            <span className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5" />
              <span>About</span>
            </span>
          </Button>
        </div>
      )}
    </div>
  );
}
