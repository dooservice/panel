import { Service, inject, type Signal } from '@angular/core';
import { injectInfiniteQuery, keepPreviousData } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import type { AuditPage } from '../domain/audit.model';
import { AUDIT_PAGE } from '../domain/constants';
import { OrgKeys } from './org-keys';

@Service()
export class OrgAudit {
  private readonly api = inject(ApiClient);
  private readonly organization = inject(ActiveOrganization);

  /** Every action when `action` is empty; call it in an injection context. */
  trail(action: Signal<string>) {
    return injectInfiniteQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: OrgKeys.audit(orgId ?? '', action()),
        queryFn: ({ pageParam }: { pageParam: number }) => this.api.get<AuditPage>(`/orgs/${orgId}/audit`, {
          limit: AUDIT_PAGE, action: action(), before: pageParam || null,
        }),
        initialPageParam: 0,
        getNextPageParam: (lastPage: AuditPage) => lastPage.next_before ?? undefined,
        enabled: orgId !== null,
        placeholderData: keepPreviousData,
      };
    });
  }
}
