import type { Api } from '../http/api-schemas';

export type SecondFactor = Api<'SecondFactorState'>;
export type AuthUser = Api<'SignInResponse'>;
export type AccountUser = Api<'UserResponse'>;
export type OrgRole = Api<'OrgRole'>;
export type Organization = Api<'OrgResponse'>;
export type LiveCredentials = Api<'LiveCredentialsResponse'>;
export type Bootstrap = Api<'BootstrapResponse'>;
