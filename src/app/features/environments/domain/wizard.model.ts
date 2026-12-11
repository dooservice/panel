export type BranchMode = 'default' | 'existing' | 'new';

export interface BranchChoice {
  mode: BranchMode;
  branch: string;
  sourceBranch: string;
}

export interface BranchFields {
  new_branch: boolean;
  branch?: string;
  source_branch?: string;
}

export type DataSource = 'blank' | 'current' | 'backup';

export interface DataChoice {
  source: DataSource;
  backupId: string;
}

export type EnvStep = 'branch' | 'data' | 'settings' | 'review';

export interface EnvDraft {
  branch: BranchChoice;
  data: DataChoice;
  neutralize: boolean;
  adminEmail: string;
  adminPassword: string;
}

/** One button of a segmented choice; a disabled one says why in its hint. */
export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
  hint?: string;
}

export interface ReviewRow {
  label: string;
  value: string;
}
