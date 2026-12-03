export interface ElectronAppApi {
  getVersion: () => Promise<string>;
}

declare global {
  interface Window {
    electronApp?: ElectronAppApi;
  }
}

export {};
