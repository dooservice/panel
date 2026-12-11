export const STALE_AFTER_MS = 30_000;

export const OPEN_JOBS_KEY = ['jobs', 'open'] as const;

export const SESSION_GONE = new Set(['authentication_required', 'session_expired']);

export const SECOND_FACTOR_NEEDED = new Set(['mfa_challenge_pending', 'mfa_enrollment_required']);
