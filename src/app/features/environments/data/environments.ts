import { Service, inject } from '@angular/core';
import { injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ENVIRONMENTS_POLL_MS, ENVIRONMENTS_STALE_MS } from '../domain/constants';
import type {
  CloneRequest, ConnectLink, EnvironmentList, JobDispatched, ProvisionEnvPayload, ServerFreshness,
} from '../domain/environment.model';
import { EnvironmentKeys } from './environment-keys';

/** Every method must run in an injection context. */
@Service()
export class Environments {
  private readonly api = inject(ApiClient);

  /** The project's environments; `enabled` holds the request back, for instance while an overview fills the cache. */
  list(projectId: () => string, enabled: () => boolean = () => true) {
    return injectQuery(() => ({
      ...this.listOptions(projectId(), enabled()),
      select: (list: EnvironmentList) => list.environments,
    }));
  }

  /** Whether the server answered the last read of the environments. */
  freshness(projectId: () => string) {
    return injectQuery(() => ({
      ...this.listOptions(projectId(), true),
      select: (list: EnvironmentList): ServerFreshness => ({
        stale: list.stale ?? false,
        refreshedAt: list.refreshed_at ?? null,
        agentOnline: list.agent_online ?? true,
      }),
    }));
  }

  provision() {
    return injectMutation(() => ({
      mutationFn: ({ project_id, request }: ProvisionEnvPayload) =>
        this.api.post<JobDispatched>(`/projects/${project_id}/environments`, request),
    }));
  }

  clone(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ envId, ...request }: CloneRequest) =>
        this.api.post<JobDispatched>(`${this.environmentPath(projectId(), envId)}/actions/clone`, request),
    }));
  }

  remove(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (envId: string) => this.api.delete<JobDispatched>(this.environmentPath(projectId(), envId)),
    }));
  }

  start(projectId: () => string) {
    return this.action(projectId, 'start');
  }

  stop(projectId: () => string) {
    return this.action(projectId, 'stop');
  }

  restart(projectId: () => string) {
    return this.action(projectId, 'restart');
  }

  rebuild(projectId: () => string) {
    return this.action(projectId, 'rebuild');
  }

  /** Moves the environment to the Odoo image its server pinned. */
  renewImage(projectId: () => string) {
    return this.action(projectId, 'renew-image');
  }

  /** A signed, single-use link that signs the person in to the environment's Odoo. */
  connect(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (envId: string) => this.api.post<ConnectLink>(`${this.environmentPath(projectId(), envId)}/connect`),
    }));
  }

  private action(projectId: () => string, action: string) {
    return injectMutation(() => ({
      mutationFn: (envId: string) => this.api.post<JobDispatched>(`${this.environmentPath(projectId(), envId)}/actions/${action}`),
    }));
  }

  private listOptions(projectId: string, enabled: boolean) {
    return {
      queryKey: EnvironmentKeys.list(projectId),
      queryFn: () => this.api.get<EnvironmentList>(`/projects/${projectId}/environments`),
      enabled: Boolean(projectId) && enabled,
      staleTime: ENVIRONMENTS_STALE_MS,
      refetchInterval: ENVIRONMENTS_POLL_MS,
    };
  }

  private environmentPath(projectId: string, envId: string): string {
    return `/projects/${projectId}/environments/${envId}`;
  }
}
