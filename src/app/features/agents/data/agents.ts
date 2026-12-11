import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { LiveFeed } from '@core/live/live-feed';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Agent, AgentMetric, PlacementOptions } from '../domain/agent.model';
import { AGENTS_POLL_MS, METRICS_HOURS, METRICS_POLL_MS } from '../domain/constants';
import { AgentKeys } from './agent-keys';

/** Call in an injection context. */
@Service()
export class Agents {
  private readonly api = inject(ApiClient);
  private readonly live = inject(LiveFeed);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  list() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: AgentKeys.servers(orgId ?? ''),
        queryFn: () => this.api.get<Agent[]>('/agents', { org_id: orgId }),
        enabled: orgId !== null,
        staleTime: AGENTS_POLL_MS,
        refetchInterval: () => this.live.pollEvery(AGENTS_POLL_MS),
      };
    });
  }

  one(agentPk: () => string) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: [...AgentKeys.servers(orgId ?? ''), agentPk()],
        queryFn: () => this.api.get<Agent>(`/agents/${agentPk()}`, { org_id: orgId }),
        enabled: orgId !== null && Boolean(agentPk()),
        staleTime: AGENTS_POLL_MS,
        refetchInterval: () => this.live.pollEvery(AGENTS_POLL_MS),
      };
    });
  }

  /** The server's last day of memory, disk and CPU readings. */
  metrics(agentPk: () => string) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: [...AgentKeys.servers(orgId ?? ''), agentPk(), 'metrics'],
        queryFn: () => this.api.get<AgentMetric[]>(`/agents/${agentPk()}/metrics`, { org_id: orgId, hours: METRICS_HOURS }),
        enabled: orgId !== null && Boolean(agentPk()),
        staleTime: METRICS_POLL_MS,
        refetchInterval: () => this.live.pollEvery(METRICS_POLL_MS),
      };
    });
  }

  placementOptions() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: AgentKeys.placement(orgId ?? ''),
        queryFn: () => this.api.get<PlacementOptions>('/placement-options', { org_id: orgId }),
        enabled: orgId !== null,
        staleTime: AGENTS_POLL_MS,
      };
    });
  }

  remove() {
    return injectMutation(() => ({
      mutationFn: (agentPk: string) => this.api.delete<unknown>(`/agents/${agentPk}`),
      onSuccess: () => {
        const orgId = this.organization.id() ?? '';
        void this.queryClient.invalidateQueries({ queryKey: AgentKeys.servers(orgId) });
        void this.queryClient.invalidateQueries({ queryKey: AgentKeys.placement(orgId) });
      },
    }));
  }
}
