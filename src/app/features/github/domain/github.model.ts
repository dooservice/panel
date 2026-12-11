import type { Api } from '@core/http/api-schemas';

export type GitHubStatus = Api<'GitHubConnectionResponse'>;

export type GitHubOwner = Api<'OwnerResponse'>;

export type GitHubRepo = Api<'RepoResponse'>;

export type CreatedGitHubRepo = Api<'CreatedRepoResponse'>;

/** `private` and `description` have defaults on the API. */
export type CreateGitHubRepoPayload = Pick<Api<'CreateRepoRequest'>, 'name'> & Partial<Api<'CreateRepoRequest'>>;

export type RepoMode = 'none' | 'create' | 'link';

