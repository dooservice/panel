import { Service, inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ODOO_VERSIONS_STALE_MS } from '../domain/constants';
import type { OdooVersionList } from '../domain/workspace.model';
import { WorkspaceKeys } from './workspace-keys';

/** Newest first. */
@Service()
export class OdooVersions {
  private readonly api = inject(ApiClient);

  /** Call it in an injection context. */
  list() {
    return injectQuery(() => ({
      queryKey: WorkspaceKeys.odooVersions,
      queryFn: () => this.api.get<OdooVersionList>('/odoo-versions'),
      staleTime: ODOO_VERSIONS_STALE_MS,
    }));
  }
}
