import type { Api } from '@core/http/api-schemas';

export type DeploymentStatus = Api<'DeploymentState'>;

export type RepoCommit = Api<'RepoCommitResponse'>;

export type Deployment = Api<'DeploymentResponse'>;

export type DeploymentList = Api<'DeploymentListResponse'>;

export type CommitsBetween = Api<'CommitsBetweenResponse'>;

export interface DeploymentDay {
  label: string;
  deployments: Deployment[];
}

export interface RollbackRequest {
  envId: string;
  revision: number;
}
