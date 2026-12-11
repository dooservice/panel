import { HOUR_MS } from './constants';
import type { EnrollmentToken, TokenState } from './enrollment.model';

export class EnrollmentTokens {
  static state(token: EnrollmentToken, now = new Date()): TokenState {
    if (token.used_at) {
      return 'used';
    }
    return new Date(token.expires_at) <= now ? 'expired' : 'active';
  }

  static hoursLeft(token: EnrollmentToken): number {
    return Math.max(0, Math.round((new Date(token.expires_at).getTime() - Date.now()) / HOUR_MS));
  }
}
