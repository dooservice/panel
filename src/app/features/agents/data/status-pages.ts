import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { StatusPage } from '../domain/agent.model';

/** Call in an injection context. */
@Service()
export class StatusPages {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  page(agentPk: () => string) {
    return injectQuery(() => ({
      queryKey: this.key(agentPk()),
      queryFn: () => this.api.get<StatusPage>(`/agents/${agentPk()}/status-page`),
    }));
  }

  /** Publishes the page, or renames it while it is published. */
  turnOn(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: (title: string) => this.api.put<StatusPage>(`/agents/${agentPk()}/status-page`, { title }),
      onSuccess: (page: StatusPage) => this.keep(agentPk(), page),
    }));
  }

  /** Moves the page to a new address; the old one stops working. */
  rotate(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<StatusPage>(`/agents/${agentPk()}/status-page/rotate`),
      onSuccess: (page: StatusPage) => this.keep(agentPk(), page),
    }));
  }

  turnOff(agentPk: () => string) {
    return injectMutation(() => ({
      mutationFn: () => this.api.delete<unknown>(`/agents/${agentPk()}/status-page`),
      onSuccess: () => this.keep(agentPk(), { enabled: false, slug: '', title: '' }),
    }));
  }

  private keep(agentPk: string, page: StatusPage): void {
    this.queryClient.setQueryData(this.key(agentPk), page);
  }

  private key(agentPk: string): string[] {
    return ['agents', 'status-page', agentPk];
  }
}
