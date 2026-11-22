/// <reference types="vite/client" />
/** 'vi' (default build) or 'en' (LOCALE=en build, served from /en/) */
declare const __LOCALE__: 'vi' | 'en'
declare const __OFFLINE_LOGOS__: {
  manifest: import('./ui/logo').LogoManifest
  assets: Record<string, string>
} | null
