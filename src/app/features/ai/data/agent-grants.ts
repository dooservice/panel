import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Grant, OdooAuthorization, OrgMcp } from '../domain/ai.model';
import { AiKeys } from './ai-keys';

/** Each method creates its query or mutation in the calling component's injection context. */
@Service()
export class AgentGrants {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  mine() {
    return injectQuery(() => ({
      queryKey: AiKeys.grants,
      queryFn: () => this.api.get<Grant[]>('/mcp/grants'),
    }));
  }

  organizationAccess(enabled: () => boolean) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: AiKeys.org(orgId ?? ''),
        queryFn: () => this.api.get<OrgMcp>(`/orgs/${orgId}/mcp`),
        enabled: orgId !== null && enabled(),
      };
    });
  }

  setOrganizationAccess() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (enabled: boolean) => this.api.put<OrgMcp>(`/orgs/${orgId}/mcp`, { enabled }),
        onSuccess: (access: OrgMcp) => this.queryClient.setQueryData(AiKeys.org(orgId), access),
      };
    });
  }

  revoke() {
    return injectMutation(() => ({
      mutationFn: (grantId: string) => this.api.delete<unknown>(`/mcp/grants/${grantId}`),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AiKeys.all }),
    }));
  }

  odooAuthorizations() {
    return injectQuery(() => ({
      queryKey: AiKeys.odoo,
      queryFn: () => this.api.get<OdooAuthorization[]>('/mcp/odoo-authorizations'),
    }));
  }

  removeOdooAuthorization() {
    return injectMutation(() => ({
      mutationFn: (authorizationId: string) => this.api.delete<unknown>(`/mcp/odoo-authorizations/${authorizationId}`),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AiKeys.odoo }),
    }));
  }
}
