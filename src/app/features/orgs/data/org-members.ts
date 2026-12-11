import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { MemberProjectsChange, MemberRoleChange, OrgMember } from '../domain/orgs.model';
import { OrgKeys } from './org-keys';

/** Each method creates its query or mutation in the calling component's injection context. */
@Service()
export class OrgMembers {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  list(enabled: () => boolean = () => true) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: OrgKeys.members(orgId ?? ''),
        queryFn: () => this.api.get<OrgMember[]>(`/orgs/${orgId}/members`),
        enabled: orgId !== null && enabled(),
      };
    });
  }

  setRole() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: ({ userId, role }: MemberRoleChange) =>
          this.api.put<OrgMember>(`/orgs/${orgId}/members/${userId}`, { role }),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  setProjects() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: ({ userId, scope, projectIds, productionConsole }: MemberProjectsChange) =>
          this.api.put<OrgMember>(`/orgs/${orgId}/members/${userId}/projects`, {
            scope, project_ids: projectIds, production_console: productionConsole,
          }),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  remove() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (userId: string) => this.api.delete<unknown>(`/orgs/${orgId}/members/${userId}`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: OrgKeys.members(orgId) });
  }
}
