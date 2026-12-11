import type { Api } from '@core/http/api-schemas';

export type AuditEntry = Api<'AuditEntryResponse'>;
export type AuditPage = Api<'AuditPageResponse'>;

export interface AuditTarget {
  name: string;
  detail: string;
}
