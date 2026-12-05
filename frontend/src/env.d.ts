/// <reference types="vite/client" />

export type UpdaterCheckStatus =
  'skipped' | 'busy' | 'up-to-date' | 'installing' | 'postponed' | 'error';

export interface UpdaterCheckResult {
  status: UpdaterCheckStatus;
  message?: string;
  currentVersion?: string;
  latestVersion?: string;
  version?: string;
}

export interface ElectronWindowAPI {
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  onMaximizedChange: (callback: (isMaximized: boolean) => void) => () => void;
}

export interface ElectronUpdaterAPI {
  checkForUpdates: () => Promise<UpdaterCheckResult>;
}

declare global {
  interface ImportMetaEnv {
    readonly PUBLIC_BACKEND_URL: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }

  interface Window {
    electronWindow?: ElectronWindowAPI;
    electronUpdater?: ElectronUpdaterAPI;
  }
}

interface ImportMetaEnv {
  readonly VITE_APP_VERSION?: string;
  readonly VITE_BACKEND_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
