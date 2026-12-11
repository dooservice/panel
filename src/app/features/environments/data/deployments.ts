import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { DEPLOYMENTS_STALE_MS } from '../domain/constants';
import type { CommitsBetween, Deployment, DeploymentList, RollbackRequest } from '../domain/deployment.model';
import type { JobDispatched } from '../domain/environment.model';
import { EnvironmentKeys } from './environment-keys';

/** Every method must run in an injection context. */
@Service()
export class Deployments {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  list(projectId: () => string, envId: () => string) {
    return injectQuery(() => ({
      queryKey: EnvironmentKeys.deployments(projectId(), envId()),
      queryFn: () => this.api.get<DeploymentList>(`/projects/${projectId()}/deployments`, { environment_id: envId() }),
      enabled: Boolean(projectId()) && Boolean(envId()),
      staleTime: DEPLOYMENTS_STALE_MS,
    }));
  }

  /** Nothing when `base` equals `head`. */
  commits(projectId: () => string, envId: () => string, base: () => string | null, head: () => string | null) {
    return injectQuery(() => this.commitsOptions(projectId(), envId(), base(), head()));
  }

  prefetchCommits(projectId: () => string, envId: () => string): (deployment: Deployment) => void {
    return deployment => {
      const options = this.commitsOptions(projectId(), envId(), deployment.commit_before, deployment.commit_after);
      if (options.enabled) {
        this.queryClient.query(options).catch(() => undefined);
      }
    };
  }

  rollback(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ envId, revision }: RollbackRequest) =>
        this.api.post<JobDispatched>(`/projects/${projectId()}/deployments/actions/rollback`, { environment_id: envId, revision }),
      onSuccess: (_: JobDispatched, { envId }: RollbackRequest) =>
        this.queryClient.invalidateQueries({ queryKey: EnvironmentKeys.deployments(projectId(), envId) }),
    }));
  }

  private commitsOptions(projectId: string, envId: string, base: string | null, head: string | null) {
    return {
      queryKey: EnvironmentKeys.deploymentCommits(projectId, envId, base, head),
      queryFn: () => this.api.get<CommitsBetween>(`/projects/${projectId}/deployments/commits`, {
        environment_id: envId, base: base ?? '', head: head ?? '',
      }),
      enabled: Boolean(projectId) && Boolean(envId) && Boolean(base) && Boolean(head) && base !== head,
      staleTime: Infinity,
    };
  }
}
