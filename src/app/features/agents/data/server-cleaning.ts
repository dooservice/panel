import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { FreedSpace } from '../domain/agent.model';
import type { CleanResult, CollectorRuns } from '../domain/cleaning.model';
import { AgentKeys } from './agent-keys';

/** Call in an injection context. */
@Service()
export class ServerCleaning {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  runs(agentPk: () => string) {
    return injectQuery(() => ({
      queryKey: this.runsKey(agentPk()),
      queryFn: () => this.api.get<CollectorRuns>(`/agents/${agentPk()}/collector/runs`),
    }));
  }

  cleanNow(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<CleanResult>(`/agents/${agentPk()}/collector/run`),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: this.runsKey(agentPk()) }),
    }));
  }

  /** Retires the repositories no environment used for `unusedDays`. */
  freeGitdSpace(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: (unusedDays: number) => this.api.post<FreedSpace>(`/agents/${agentPk()}/gitd/free-space`, { unused_days: unusedDays }),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AgentKeys.servers(this.organization.id() ?? '') }),
    }));
  }

  private runsKey(agentPk: string): string[] {
    return ['agents', 'collector', agentPk];
  }
}
