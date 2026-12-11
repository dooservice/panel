import type { Api } from '@core/http/api-schemas';

export type CloudName = Api<'CloudName'>;

export type ProvisionedServerState = 'creating' | 'installing' | 'ready' | 'failed';

export type CloudCredential = Api<'CloudCredentialResponse'>;

export type CloudsOverview = Api<'CloudsResponse'>;

export type ServerSize = Api<'ServerSizeResponse'>;

export type CloudCatalog = Api<'CloudCatalogResponse'>;

/** A machine on the organization's cloud account; `enrolled` when it is one of its servers. */
export type CloudServer = Api<'CloudServerResponse'>;

/** A server the panel ordered from a cloud, until its agent is ready. */
export type ProvisionedServer = Omit<Api<'ProvisionedServerResponse'>, 'state'> & { state: ProvisionedServerState };

/** The browser's time zone is added when it is sent. */
export type LaunchServerPayload = Omit<Api<'LaunchServerRequest'>, 'timezone'>;

export type CloudCredentialInput = Api<'SaveCloudCredentialRequest'> & { cloud: CloudName };
