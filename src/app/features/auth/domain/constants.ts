/** How long to wait before another verification email may be asked for, in seconds. */
export const RESEND_COOLDOWN_SECONDS = 60;

/** Lengths of what a second-factor box accepts: an app's code, or a recovery code from this length up. */
export const APP_CODE_LENGTH = 6;
export const RECOVERY_CODE_MIN_LENGTH = 20;

/** The authenticator secret is shown in groups of this many characters, to be typed by hand. */
export const SECRET_GROUP_SIZE = 4;

export const RECOVERY_CODES_FILE = 'dooservice-recovery-codes.txt';

/** Marks in a browser's user agent, in the order they are checked, and the names they stand for. */
export const BROWSER_MARKS: [string, string][] = [
  ['Edg/', 'Edge'], ['OPR/', 'Opera'], ['Firefox/', 'Firefox'], ['Chrome/', 'Chrome'], ['Safari/', 'Safari'],
];

export const SYSTEM_MARKS: [string, string][] = [
  ['Windows', 'Windows'], ['iPhone', 'iOS'], ['iPad', 'iPadOS'], ['Android', 'Android'], ['Mac OS', 'macOS'], ['Linux', 'Linux'],
];

/** The legal pages the sign-up text links to, by the tag that marks each link. */
export const SIGN_UP_LEGAL_TAGS = ['terms', 'privacy'] as const;

export const SETTINGS_LINKS = [
  { path: '/settings/account', labelKey: 'settings:nav.account' },
  { path: '/settings/security', labelKey: 'settings:nav.security' },
  { path: '/settings/ai', labelKey: 'settings:nav.ai' },
] as const;
