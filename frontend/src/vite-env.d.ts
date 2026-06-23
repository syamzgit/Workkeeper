/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MODE: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_TOKEN_REFRESH_THRESHOLD: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
