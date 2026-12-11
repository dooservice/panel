import type { Api } from '@core/http/api-schemas';

export type StorageProject = Api<'StorageProjectResponse'>;

export type StorageUsage = Required<Api<'StorageResponse'>>;

export type Capacity = Api<'CapacityResponse'>;

export type WorkerTier = Api<'WorkerTierResponse'>;

export type ProjectResources = Required<Api<'ProjectResourcesResponse'>>;

export type HealthTable = Api<'HealthTableResponse'>;

export type HealthFinding = Api<'HealthFindingResponse'>;

export type ScannedTable = Api<'ScannedTableResponse'>;

export type DatabaseHealth = Required<Api<'DatabaseHealthResponse'>>;

export type HistoryPoint = Api<'HistoryPointResponse'>;

export type UsageHistory = Required<Api<'UsageHistoryResponse'>>;

export interface GrowthSeries {
  environment: string;
  points: { day: string; bytes: number }[];
}

export interface TierCard {
  workers: number;
  memoryGb: number;
  /** The API refuses shrinking: it would strand the sessions those workers serve. */
  locked: boolean;
  full: boolean;
  look: TierLook;
  titleKey: string | null;
  hintKey: string;
}

export type TierLook = 'blocked' | 'active' | 'idle';

export interface StoragePart {
  key: string;
  icon: string;
  gb: number;
  percent: number;
  tone: string;
}
