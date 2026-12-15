/** Where the build publishes the panel's texts from the locales submodule. */
export const TRANSLATIONS_PATH = 'locales';

/** The panel's namespaces: one file each under locales/<language>/panel/, joined by the build into panel.json. */
export const PANEL_NAMESPACES = [
  'agents', 'ai', 'alerts', 'auth', 'backups', 'common', 'deployments',
  'environments', 'errors', 'github', 'orgs', 'projects', 'resources', 'settings', 'tour',
] as const;

export const DEFAULT_NAMESPACE = 'common';

export const FALLBACK_LANGUAGE = 'en';

export const LANGUAGE_STORAGE_KEY = 'i18nextLng';

export const MEGABYTE = 1024 ** 2;

export const GIGABYTE = 1024 ** 3;
