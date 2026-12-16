import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { HISTORY_DAYS } from '../domain/constants';
import type { DatabaseHealth, Load, LoadPeriod, ProjectResources, UsageHistory, WorkerChangeTime } from '../domain/resources.model';

/** Call in an injection context. */
@Service()
export class ProjectUsage {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  resources(projectId: () => string) {
    return injectQuery(() => ({
      queryKey: this.resourcesKey(projectId()),
      queryFn: () => this.api.get<ProjectResources>(`/resources/projects/${projectId()}`),
      enabled: Boolean(projectId()),
    }));
  }

  setWorkers(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ workers, when }: { workers: number; when: WorkerChangeTime }) =>
        this.api.put<ProjectResources>(`/resources/projects/${projectId()}/workers`, { production_workers: workers, when }),
      onSuccess: (resources: ProjectResources) => this.queryClient.setQueryData(this.resourcesKey(projectId()), resources),
    }));
  }

  history(projectId: () => string) {
    return injectQuery(() => ({
      queryKey: ['resources', 'history', projectId(), HISTORY_DAYS],
      queryFn: () => this.api.get<UsageHistory>(`/resources/projects/${projectId()}/history`, { days: HISTORY_DAYS }),
      enabled: Boolean(projectId()),
      staleTime: 300_000,
    }));
  }

  load(projectId: () => string, environmentId: () => string, period: () => LoadPeriod) {
    return injectQuery(() => ({
      queryKey: ['resources', 'load', projectId(), environmentId(), period()],
      queryFn: () => this.api.get<Load>(
        `/resources/projects/${projectId()}/environments/${environmentId()}/load`, { period: period() },
      ),
      enabled: Boolean(projectId()) && Boolean(environmentId()),
      staleTime: 60_000,
    }));
  }

  databaseHealth(projectId: () => string, environmentId: () => string, enabled: () => boolean) {
    return injectQuery(() => ({
      queryKey: ['resources', 'db-health', projectId(), environmentId()],
      queryFn: () => this.api.get<DatabaseHealth>(
        `/resources/projects/${projectId()}/environments/${environmentId()}/database-health`,
      ),
      enabled: enabled() && Boolean(projectId()) && Boolean(environmentId()),
      staleTime: 300_000,
      retry: false,
    }));
  }

  private resourcesKey(projectId: string) {
    return ['resources', 'project', projectId];
  }
}
