import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Agent, ServerCertificate, ServerNetworkInput } from '../domain/agent.model';
import { AgentKeys } from './agent-keys';

/** Call in an injection context. */
@Service()
export class NetworkSettings {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  /** The platform's domain, under which every server gets its own name. */
  platformDomain() {
    return injectQuery(() => ({
      queryKey: ['platform-domain'],
      queryFn: () => this.api.get<{ base_domain: string }>('/platform-domain'),
      staleTime: Infinity,
    }));
  }

  certificate(agentPk: () => string) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: this.certificateKey(orgId ?? '', agentPk()),
        queryFn: () => this.api.get<ServerCertificate>(`/orgs/${orgId}/servers/${agentPk()}/certificate`),
        enabled: orgId !== null && Boolean(agentPk()),
      };
    });
  }

  save(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: (network: ServerNetworkInput) =>
        this.api.put<Agent>(`/agents/${agentPk()}/network`, network, { org_id: this.organization.id() ?? '' }),
      onSuccess: () => {
        const orgId = this.organization.id() ?? '';
        void this.queryClient.invalidateQueries({ queryKey: AgentKeys.servers(orgId) });
        void this.queryClient.invalidateQueries({ queryKey: this.certificateKey(orgId, agentPk()) });
      },
    }));
  }

  issueCertificate(agentPk: () => string) {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: () => this.api.post<ServerCertificate>(`/orgs/${orgId}/servers/${agentPk()}/certificate`),
        onSuccess: (certificate: ServerCertificate) =>
          this.queryClient.setQueryData(this.certificateKey(orgId, agentPk()), certificate),
      };
    });
  }

  private certificateKey(orgId: string, agentPk: string): string[] {
    return ['agents', 'certificate', orgId, agentPk];
  }
}
