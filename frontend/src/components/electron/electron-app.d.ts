export type GithubReleaseCheckResult = {
  status: 'up-to-date' | 'update-available' | 'error';
  currentVersion: string;
  latestVersion: string | null;
  releaseUrl: string | null;
  message: string;
};

export type UpdaterCheckResult = {
  status: 'skipped' | 'busy' | 'up-to-date' | 'installing' | 'postponed' | 'error';
  currentVersion?: string;
  latestVersion?: string;
  version?: string;
  message?: string;
};

export type ElectronAppApi = {
  getVersion: () => Promise<string>;
  checkGithubRelease: () => Promise<GithubReleaseCheckResult>;
};

export type ElectronUpdaterApi = {
  checkForUpdates: () => Promise<UpdaterCheckResult>;
};

declare global {
  interface Window {
    electronApp?: ElectronAppApi;
    electronUpdater?: ElectronUpdaterApi;
  }
}
