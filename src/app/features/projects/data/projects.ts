import { type Signal, Service, computed, debounced, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { NAME_CHECK_DELAY_MS, NAME_CHECK_MIN_LENGTH, NAME_CHECK_STALE_MS, PROJECTS_STALE_MS } from '../domain/constants';
import type { CreateProjectPayload, Project, ProjectCreated, ProjectPlacement } from '../domain/project.model';
import { ProjectKeys } from './project-keys';

/** Call every method from a field initializer or the constructor. */
@Service()
export class Projects {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);
  private readonly router = inject(Router);

  list() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ProjectKeys.list(orgId ?? ''),
        queryFn: () => this.api.get<Project[]>('/projects', { org_id: orgId }),
        enabled: orgId !== null,
        staleTime: PROJECTS_STALE_MS,
      };
    });
  }

  /** Taken from `list()`; null while it loads or when it is not there. */
  byId(projectId: () => string): Signal<Project | null> {
    const projects = this.list();
    return computed(() => projects.data()?.find(project => project.id === projectId()) ?? null);
  }

  /** Whether `name` is free where the project would go, checked once typing pauses. */
  nameAvailable(name: () => string, placement: () => ProjectPlacement) {
    const settledName = debounced(name, NAME_CHECK_DELAY_MS);
    return injectQuery(() => {
      const checked = settledName.value();
      const { orgId = '', agentPk = '' } = placement();
      return {
        queryKey: ProjectKeys.nameCheck(checked, orgId, agentPk),
        queryFn: () => this.api
          .get<{ available: boolean }>('/projects/name-availability', { name: checked, org_id: orgId, agent_pk: agentPk })
          .then(answer => answer.available),
        enabled: checked.length >= NAME_CHECK_MIN_LENGTH && orgId !== '',
        staleTime: NAME_CHECK_STALE_MS,
      };
    });
  }

  create() {
    return injectMutation(() => ({
      mutationFn: (payload: CreateProjectPayload) => this.api.post<ProjectCreated>('/projects', payload),
      onSuccess: () => this.refresh(),
    }));
  }

  /** Then opens the project list. */
  remove() {
    return injectMutation(() => ({
      mutationFn: (projectId: string) => this.api.delete<{ ok: boolean }>(`/projects/${projectId}`),
      onSuccess: () => {
        void this.refresh();
        void this.router.navigateByUrl('/projects');
      },
    }));
  }

  lock() {
    return injectMutation(() => ({
      mutationFn: (projectId: string) => this.api.put<{ locked: boolean }>(`/projects/${projectId}/lock`),
      onSuccess: () => this.refresh(),
    }));
  }

  unlock() {
    return injectMutation(() => ({
      mutationFn: (projectId: string) => this.api.delete<{ locked: boolean }>(`/projects/${projectId}/lock`),
      onSuccess: () => this.refresh(),
    }));
  }

  private refresh(): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: ProjectKeys.all });
  }
}
