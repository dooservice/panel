import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { BackupStorage, CustomerStorage, StorageValues } from '../domain/storage.model';
import { OrgKeys } from './org-keys';

/** Each method creates its query or mutation in the calling component's injection context. */
@Service()
export class OrgStorage {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  summary() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: OrgKeys.storage(orgId ?? ''),
        queryFn: () => this.api.get<BackupStorage>(`/orgs/${orgId}/backup-storage`),
        enabled: orgId !== null,
      };
    });
  }

  save() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (values: StorageValues) => this.api.put<CustomerStorage>(`/orgs/${orgId}/backup-storage`, values),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  forget() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: () => this.api.delete<unknown>(`/orgs/${orgId}/backup-storage`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: OrgKeys.storage(orgId) });
  }
}
