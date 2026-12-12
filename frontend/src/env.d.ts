/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly PUBLIC_BACKEND_URL?: string;
    readonly VITE_APP_VERSION?: string;
    readonly VITE_BACKEND_URL?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export {};
