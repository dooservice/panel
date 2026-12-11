import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { DEPLOY_KEY_STALE_MS } from '../domain/constants';
import type { KeysResynced, ProjectDeployKey } from '../domain/workspace.model';
import { WorkspaceKeys } from './workspace-keys';

/** Call in an injection context. */
@Service()
export class ProjectDeployKeys {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  of(projectId: () => string) {
    return injectQuery(() => {
      const id = projectId();
      return {
        queryKey: WorkspaceKeys.deployKey(id),
        queryFn: () => this.api.get<ProjectDeployKey>(`/projects/${id}/deploy-key`),
        enabled: Boolean(id),
        staleTime: DEPLOY_KEY_STALE_MS,
      };
    });
  }

  install(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<ProjectDeployKey>(`/projects/${projectId()}/deploy-key`),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: WorkspaceKeys.deployKey(projectId()) }),
    }));
  }

  /** Also removes the keys no longer used. */
  resync(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<KeysResynced>(
        `/projects/${projectId()}/environments/${environmentId()}/submodules/resync-keys`,
      ),
      onSuccess: () => {
        void this.queryClient.invalidateQueries({ queryKey: WorkspaceKeys.projectKeys });
        void this.queryClient.invalidateQueries({ queryKey: WorkspaceKeys.projectSubmodules(projectId()) });
      },
    }));
  }
}
