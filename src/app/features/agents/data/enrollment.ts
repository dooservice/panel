import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { TOKENS_STALE_MS } from '../domain/constants';
import type { EnrollmentToken, IssuedEnrollmentToken } from '../domain/enrollment.model';
import { UpdateClock } from '../domain/update-clock';

/** Call in an injection context. */
@Service()
export class Enrollment {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  tokens() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: this.key(orgId ?? ''),
        queryFn: () => this.api.get<EnrollmentToken[]>(`/orgs/${orgId}/agent-tokens`),
        enabled: orgId !== null,
        staleTime: TOKENS_STALE_MS,
      };
    });
  }

  /** The server joins in the browser's time zone. */
  issue() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (label: string) =>
          this.api.post<IssuedEnrollmentToken>(`/orgs/${orgId}/agent-tokens`, { label, timezone: UpdateClock.browserZone() }),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  revoke() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (tokenId: string) => this.api.delete<unknown>(`/orgs/${orgId}/agent-tokens/${tokenId}`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: this.key(orgId) });
  }

  private key(orgId: string): string[] {
    return ['agent-tokens', orgId];
  }
}
