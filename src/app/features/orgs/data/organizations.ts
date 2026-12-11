import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { ORGANIZATIONS_KEY } from '@core/session/session.constants';
import type { Organization } from '../domain/orgs.model';

/** Each method creates its mutation in the calling component's injection context. */
@Service()
export class Organizations {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  create() {
    return injectMutation(() => ({
      mutationFn: (name: string) => this.api.post<Organization>('/orgs', { name }),
      onSuccess: () => this.refresh(),
    }));
  }

  rename() {
    return injectMutation(() => {
      const orgId = this.organization.id();
      return {
        mutationFn: (name: string) => this.api.patch<Organization>(`/orgs/${orgId}`, { name }),
        onSuccess: () => this.refresh(),
      };
    });
  }

  remove() {
    return injectMutation(() => ({
      mutationFn: (orgId: string) => this.api.delete<unknown>(`/orgs/${orgId}`),
      onSuccess: () => this.refresh(),
    }));
  }

  private refresh(): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_KEY });
  }
}
