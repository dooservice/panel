export interface CreateProjectValues {
  name: string;
  agent_pk: string;
  production_workers: number;
  odoo_version: string;
  timezone: string;
  language: string;
  admin_email: string;
  admin_password: string;
}

export type WizardStepId = 'basics' | 'resources' | 'admin' | 'repository' | 'review';

export interface RepoResolution {
  full_name: string;
  id: number;
  default_branch: string;
}

export interface LocalizationOption {
  value: string;
  label: string;
}

export interface WorkerTier {
  workers: number;
  memory: number;
  fits: boolean;
}

export interface PlacementChoice {
  id: string;
  title: string;
  subtitle: string;
  note: string | null;
}

interface ReviewLine {
  label: string;
  value: string;
  mono?: boolean;
}

export interface ReviewBlock {
  title: string;
  step: WizardStepId;
  lines: ReviewLine[];
}
