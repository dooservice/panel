import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { CloudCatalog, CloudCredentialInput, CloudName, CloudServer, CloudsOverview } from '../domain/cloud.model';
import { CATALOG_STALE_MS, CLOUDS_STALE_MS, INVENTORY_STALE_MS } from '../domain/constants';

/** Call in an injection context. */
@Service()
export class Clouds {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  overview() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: this.overviewKey(orgId ?? ''),
        queryFn: () => this.api.get<CloudsOverview>(`/orgs/${orgId}/clouds`),
        enabled: orgId !== null,
        staleTime: CLOUDS_STALE_MS,
      };
    });
  }

  /** The regions and machine sizes `cloud` sells; nothing is asked until a cloud is chosen. */
  catalog(cloud: () => CloudName | null) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ['clouds', orgId ?? '', cloud() ?? 'hetzner', 'catalog'],
        queryFn: () => this.api.get<CloudCatalog>(`/orgs/${orgId}/clouds/${cloud()}/catalog`),
        enabled: orgId !== null && cloud() !== null,
        staleTime: CATALOG_STALE_MS,
        retry: false,
      };
    });
  }

  inventory(cloud: () => CloudName) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ['clouds', orgId ?? '', cloud(), 'servers'],
        queryFn: () => this.api.get<CloudServer[]>(`/orgs/${orgId}/clouds/${cloud()}/servers`),
        enabled: orgId !== null,
        staleTime: INVENTORY_STALE_MS,
        retry: false,
      };
    });
  }

  saveCredential() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: ({ cloud, token, label }: CloudCredentialInput) =>
          this.api.put<unknown>(`/orgs/${orgId}/clouds/${cloud}`, { token, label }),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  forgetCredential() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (cloud: CloudName) => this.api.delete<unknown>(`/orgs/${orgId}/clouds/${cloud}`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: this.overviewKey(orgId) });
  }

  private overviewKey(orgId: string): string[] {
    return ['clouds', orgId];
  }
}
