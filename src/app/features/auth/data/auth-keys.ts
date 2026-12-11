export class AuthKeys {
  static readonly mfaStatus = ['auth', 'mfa'] as const;
  static readonly enrollment = ['auth', 'mfa', 'enrollment'] as const;
  static readonly sessions = ['auth', 'sessions'] as const;
}
