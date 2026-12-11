import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { AppConfig } from '@core/config/app-config';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { CONSOLE_BACKUP_POLL_MS, PULL_REQUESTS_REFRESH_MS } from '../domain/constants';
import type {
  ConsoleBackup, ConsoleOpenRequest, ConsoleOpened, ConsolePolicy, ConsoleTarget, PublishedPullRequest,
} from '../domain/console.model';
import { EnvironmentKeys } from './environment-keys';

/** Every method must run in an injection context. */
@Service()
export class Consoles {
  private readonly api = inject(ApiClient);
  private readonly config = inject(AppConfig);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  open(projectId: () => string, envId: () => string) {
    return injectMutation(() => ({
      mutationFn: (request: ConsoleOpenRequest) => this.api.post<ConsoleOpened>(this.consolePath(projectId(), envId()), request),
    }));
  }

  /** A fresh credential for a session, also used to reattach to it after a reload. */
  renew(projectId: string, envId: string, sessionId: string): Promise<ConsoleOpened> {
    return this.api.post<ConsoleOpened>(`${this.consolePath(projectId, envId)}/${sessionId}/credentials`);
  }

  targetOf(opened: ConsoleOpened): ConsoleTarget {
    return { agentId: opened.agent_id, sessionId: opened.session_id, url: opened.nats_ws_url || this.config.natsWsUrl };
  }

  async close(projectId: string, envId: string, sessionId: string): Promise<void> {
    await this.api.delete<unknown>(`${this.consolePath(projectId, envId)}/${sessionId}`);
  }

  pullRequests(projectId: () => string, envId: () => string) {
    return injectQuery(() => ({
      queryKey: EnvironmentKeys.pullRequests(projectId(), envId()),
      queryFn: () => this.api.get<PublishedPullRequest[]>(`${this.consolePath(projectId(), envId())}/pull-requests`),
      refetchInterval: PULL_REQUESTS_REFRESH_MS,
    }));
  }

  /** The copy of production a session took, polled until it is ready. */
  backup(projectId: () => string, envId: () => string, sessionId: () => string | null) {
    return injectQuery(() => ({
      queryKey: EnvironmentKeys.consoleBackup(sessionId()),
      queryFn: () => this.api.get<ConsoleBackup | null>(`${this.consolePath(projectId(), envId())}/${sessionId()}/backup`),
      enabled: Boolean(sessionId()),
      refetchInterval: (query: { state: { data: ConsoleBackup | null | undefined } }) =>
        !query.state.data || query.state.data.state === 'backing_up' ? CONSOLE_BACKUP_POLL_MS : false,
    }));
  }

  /** Whether the active organization lets the AI tools into production consoles. */
  policy() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: EnvironmentKeys.consolePolicy(orgId ?? ''),
        queryFn: () => this.api.get<ConsolePolicy>('/console/policy', { org_id: orgId }),
        enabled: orgId !== null,
      };
    });
  }

  setPolicy() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (policy: ConsolePolicy) => this.api.put<ConsolePolicy>('/console/policy', policy, { org_id: orgId }),
        onSuccess: (policy: ConsolePolicy) => this.queryClient.setQueryData(EnvironmentKeys.consolePolicy(orgId), policy),
      };
    });
  }

  private consolePath(projectId: string, envId: string): string {
    return `/projects/${projectId}/environments/${envId}/console`;
  }
}
