/** How often a screen polls while the live connection is up: only as a safety net. */
export const POLL_WHILE_LIVE_MS = 120_000;

export const RENEW_BEFORE_EXPIRY_MS = 60_000;

export const RECONNECT_MAX_WAIT_MS = 60_000;

/** The first part of the session's and the bootstrap's keys: refetching them on a resync would restart the live feed. */
export const KEPT_ON_RESYNC = new Set<unknown>(['auth', 'me']);
