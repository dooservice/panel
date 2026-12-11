import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { OPEN_JOBS_KEY } from '@core/query/query.constants';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Agent, Rollout, UpdateSchedule } from '../domain/agent.model';
import { ROLLOUT_POLL_MS, ROLLOUT_STALE_MS } from '../domain/constants';
import { AgentKeys } from './agent-keys';

/** Call in an injection context. */
@Service()
export class ServerUpdates {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  rollout() {
    return injectQuery(() => ({
      queryKey: ['agents', 'rollout'],
      queryFn: () => this.api.get<Rollout>('/agents/rollout'),
      staleTime: ROLLOUT_STALE_MS,
      refetchInterval: ROLLOUT_POLL_MS,
    }));
  }

  setSchedule(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: (schedule: UpdateSchedule) => this.api.put<Agent>(`/agents/${agentPk()}/update-schedule`, schedule),
      onSuccess: () => this.refreshAgents(),
    }));
  }

  earlyUpdates(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: (early: boolean) => this.api.put<Agent>(`/agents/${agentPk()}/early-updates`, { early_updates: early }),
      onSuccess: () => this.refreshAgents(),
    }));
  }

  update(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<{ job_id: string; from_version: string; to_version: string }>(`/agents/${agentPk()}/update`),
      onSuccess: () => this.refreshAgentsAndJobs(),
    }));
  }

  /** Brings the shared pieces up to the platform the server already adopted, as a job. */
  applyShared(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<{ job_id: string }>(`/agents/${agentPk()}/platform/apply-shared`),
      onSuccess: () => this.refreshAgentsAndJobs(),
    }));
  }

  private refreshAgents(): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: AgentKeys.servers(this.organization.id() ?? '') });
  }

  private refreshAgentsAndJobs(): void {
    void this.queryClient.invalidateQueries({ queryKey: OPEN_JOBS_KEY });
    void this.refreshAgents();
  }
}
