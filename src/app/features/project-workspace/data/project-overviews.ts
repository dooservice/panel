import { Service, inject } from '@angular/core';
import { QueryClient, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { OVERVIEW_STALE_MS, SUMMARIES_STALE_MS } from '../domain/constants';
import type { ProjectOverview, ProjectSummary } from '../domain/workspace.model';
import { WorkspaceKeys } from './workspace-keys';

/** Call each method in an injection context. */
@Service()
export class ProjectOverviews {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  /** Also fills the project's environments cache. */
  of(projectId: () => string) {
    return injectQuery(() => {
      const id = projectId();
      return {
        queryKey: WorkspaceKeys.overview(id),
        queryFn: async () => {
          const overview = await this.api.get<ProjectOverview>(`/projects/${id}/overview`);
          this.queryClient.setQueryData(['environments', id], overview.environments);
          return overview;
        },
        enabled: Boolean(id),
        staleTime: OVERVIEW_STALE_MS,
      };
    });
  }

  summaries() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: WorkspaceKeys.summaries(orgId ?? ''),
        queryFn: () => this.api.get<ProjectSummary[]>('/projects/summaries', { org_id: orgId }),
        enabled: orgId !== null,
        staleTime: SUMMARIES_STALE_MS,
      };
    });
  }
}
