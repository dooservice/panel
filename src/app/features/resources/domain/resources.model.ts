import type { Api } from '@core/http/api-schemas';

export type StorageProject = Api<'StorageProjectResponse'>;

export type StorageUsage = Required<Api<'StorageResponse'>>;

export type Capacity = Api<'CapacityResponse'>;

export type WorkerTier = Api<'WorkerTierResponse'>;

export type ProjectResources = Required<Api<'ProjectResourcesResponse'>>;

export type WorkerAdvice = Api<'WorkerAdviceResponse'>;

export type WorkerChangeTime = Api<'UpdateWorkersRequest'>['when'];

export type HealthTable = Api<'HealthTableResponse'>;

export type HealthFinding = Api<'HealthFindingResponse'>;

export type ScannedTable = Api<'ScannedTableResponse'>;

export type DatabaseHealth = Required<Api<'DatabaseHealthResponse'>>;

export type HistoryPoint = Api<'HistoryPointResponse'>;

export type UsageHistory = Required<Api<'UsageHistoryResponse'>>;

export type LoadPoint = Api<'LoadPointResponse'>;

export type Load = Required<Api<'LoadResponse'>>;

export type LoadPeriod = Load['period'];

/** One small chart of the load card: its name, the figure it leads with, and the line under it. */
export interface LoadTileView {
  labelKey: string;
  value: string;
  values: number[];
  warning: boolean;
}

export interface GrowthSeries {
  environment: string;
  points: { day: string; bytes: number }[];
}

export interface TierCard {
  workers: number;
  memoryGb: number;
  ceilingGb: number;
  full: boolean;
  active: boolean;
  titleKey: string | null;
  hintKey: string;
}

export interface StoragePart {
  key: string;
  icon: string;
  gb: number;
  percent: number;
  tone: string;
}
