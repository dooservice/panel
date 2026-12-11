export const API_PATH = '/api/v2';

export const UNLOCK_REQUIRED = 'mfa_unlock_required';

/** Never answers UNLOCK_REQUIRED itself, so it is not retried. */
export const UNLOCK_ROUTE = '/auth/mfa/unlock';
