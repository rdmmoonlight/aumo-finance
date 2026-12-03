export {};

export type GithubReleaseCheckResult = {
  status: 'up-to-date' | 'update-available' | 'error';
  currentVersion: string;
  latestVersion: string | null;
  releaseUrl: string | null;
  message: string;
};

export type ElectronAppApi = {
  getVersion: () => Promise<string>;
  checkGithubRelease: () => Promise<GithubReleaseCheckResult>;
};

declare global {
  interface Window {
    electronApp?: ElectronAppApi;
  }
}
