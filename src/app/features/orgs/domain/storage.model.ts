import type { Api } from '@core/http/api-schemas';

export type CustomerStorage = Api<'CustomerStorageResponse'>;
export type BackupLocation = Api<'LocationResponse'>;
export type VaultSummary = Api<'VaultResponse'>;
export type Retention = Api<'RetentionResponse'>;
export type BackupStorage = Required<Api<'BackupStorageResponse'>>;

export interface StorageValues {
  endpoint: string;
  access_key: string;
  secret_key: string;
  bucket: string;
  region: string;
}

export interface ProjectRow {
  id: string;
  name: string;
  bytes: number[];
  total: number;
}
