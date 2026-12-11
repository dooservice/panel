import { Service, inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Capacity, StorageUsage } from '../domain/resources.model';

/** Call in an injection context. */
@Service()
export class ServerUsage {
  private readonly api = inject(ApiClient);
  private readonly organization = inject(ActiveOrganization);

  storage(agentPk: () => string | undefined) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ['resources', 'storage', orgId ?? '', agentPk() ?? ''],
        queryFn: () => this.api.get<StorageUsage>(`/resources/servers/${agentPk()}/storage`, { org_id: orgId }),
        enabled: orgId !== null && Boolean(agentPk()),
        staleTime: 60_000,
      };
    });
  }

  capacity(agentPk: () => string | undefined) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ['resources', 'capacity', orgId ?? '', agentPk() ?? ''],
        queryFn: () => this.api.get<Capacity>(`/resources/servers/${agentPk()}/capacity`, { org_id: orgId }),
        enabled: orgId !== null && Boolean(agentPk()),
        staleTime: 10_000,
      };
    });
  }
}
