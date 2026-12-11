import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { LaunchServerPayload, ProvisionedServer } from '../domain/cloud.model';
import { ORDERS_POLL_MS } from '../domain/constants';
import { UpdateClock } from '../domain/update-clock';

/** Call in an injection context. */
@Service()
export class CloudServers {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  /** Polled while one is still being created or installed. */
  list() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: this.key(orgId ?? ''),
        queryFn: () => this.api.get<ProvisionedServer[]>(`/orgs/${orgId}/cloud-servers`),
        enabled: orgId !== null,
        refetchInterval: query =>
          query.state.data?.some(server => server.state === 'creating' || server.state === 'installing') ? ORDERS_POLL_MS : false,
      };
    });
  }

  /** Buys the server; it joins the organization in the browser's time zone. */
  launch() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (payload: LaunchServerPayload) =>
          this.api.post<ProvisionedServer>(`/orgs/${orgId}/cloud-servers`, { ...payload, timezone: UpdateClock.browserZone() }),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  discard() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (serverId: string) => this.api.delete<unknown>(`/orgs/${orgId}/cloud-servers/${serverId}`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: this.key(orgId) });
  }

  private key(orgId: string): string[] {
    return ['cloud-servers', orgId];
  }
}
