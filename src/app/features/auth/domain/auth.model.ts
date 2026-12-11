import type { Api } from '@core/http/api-schemas';

export type MfaStatus = Api<'MfaStatusResponse'>;
export type MfaEnrollment = Api<'MfaEnrollmentResponse'>;
export type RecoveryCodes = Api<'RecoveryCodesResponse'>;
export type AuthSession = Api<'SessionResponse'>;
export type ChangePasswordPayload = Api<'ChangePasswordRequest'>;
export type RegisterResponse = Api<'RegistrationPending'>;
export type LoginPayload = Api<'LoginRequest'>;
export type VerifyEmailPayload = Api<'VerifyEmailRequest'>;
export type ResetPasswordPayload = Api<'ResetPasswordRequest'>;

/** The API's sign-up, resend and forgot-password bodies, without the language the panel adds. */
export type RegisterPayload = Omit<Api<'RegisterRequest'>, 'language'>;
export type ResendVerificationPayload = Omit<Api<'ResendVerificationRequest'>, 'language'>;
export type ForgotPasswordPayload = Omit<Api<'ForgotPasswordRequest'>, 'language'>;

export interface SignUpValues {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface ProfileValues {
  display_name: string;
}

export interface NewPasswordValues {
  new_password: string;
  confirm_password: string;
}

export interface ArrivalState {
  email?: string;
  from?: string;
}

export type SecurityStep = { kind: 'authenticator' } | { kind: 'codes'; codes: string[] } | null;
