import type { Api } from '@core/http/api-schemas';

/** A single-use invitation for a server to join the organization. */
export type EnrollmentToken = Api<'EnrollmentTokenResponse'>;

/** The plaintext token exists only in this response: the API keeps a hash. */
export type IssuedEnrollmentToken = Api<'IssuedEnrollmentTokenResponse'>;

export type TokenState = 'active' | 'used' | 'expired';

export type InstallSystem = 'linux' | 'windows';
