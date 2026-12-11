import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type {
  AlertAudience, AlertLevel, AlertRecipient, AudienceLinkAction, NewRecipient,
} from '../domain/alert.model';

/** Call in an injection context. */
@Service()
export class Audience {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  audience() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: ['alerts', 'audience', orgId ?? ''],
        queryFn: () => this.api.get<AlertAudience>('/alerts/audience', { org_id: orgId }),
        enabled: orgId !== null,
      };
    });
  }

  setMine() {
    return injectMutation(() => ({
      mutationFn: (level: AlertLevel) => this.api.put('/alerts/audience/me', { level }, { org_id: this.orgId() }),
      onSuccess: () => this.refresh(),
    }));
  }

  add() {
    return injectMutation(() => ({
      mutationFn: (recipient: NewRecipient) =>
        this.api.post<AlertRecipient>('/alerts/audience', recipient, { org_id: this.orgId() }),
      onSuccess: () => this.refresh(),
    }));
  }

  change() {
    return injectMutation(() => ({
      mutationFn: ({ id, level }: { id: string; level: AlertLevel }) =>
        this.api.patch(`/alerts/audience/${id}`, { level }, { org_id: this.orgId() }),
      onSuccess: () => this.refresh(),
    }));
  }

  remove() {
    return injectMutation(() => ({
      mutationFn: (id: string) => this.api.delete(`/alerts/audience/${id}`, { org_id: this.orgId() }),
      onSuccess: () => this.refresh(),
    }));
  }

  test() {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<{ sent: number }>('/alerts/test', {}, { org_id: this.orgId() }),
    }));
  }

  /** Confirms an address or takes it off the list, with the emailed link's token. */
  link() {
    return injectMutation(() => ({
      mutationFn: ({ action, token }: { action: AudienceLinkAction; token: string }) =>
        this.api.post(`/alerts/audience/${action}`, { token }),
    }));
  }

  private orgId(): string {
    return this.organization.id() ?? '';
  }

  private refresh(): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: ['alerts', 'audience', this.orgId()] });
  }
}
