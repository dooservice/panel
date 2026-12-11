import type { RuntimeState } from '@features/environments';
import type { CreateProjectValues, WizardStepId } from './create-project.model';
import type { ListHead, ProjectListLayout, ProjectSort, StateLook } from './workspace.model';

export const VIEW_STORAGE_KEY = 'projects.view';

/** Refusals that mean the person must add the submodule from their own copy. */
export const BY_HAND = new Set(['submodule_not_declared', 'no_github_account']);

export const STATE_OF: Record<RuntimeState, StateLook> = {
  running: { key: 'running', variant: 'success' },
  provisioning: { key: 'starting', variant: 'muted' },
  stopped: { key: 'stopped', variant: 'danger' },
  failed: { key: 'failed', variant: 'danger' },
};

export const REGION_LABELS: Record<string, string> = {
  'eu-west': 'Europe West',
  'eu-north': 'Europe North',
  'us-east': 'US East',
  'us-west': 'US West',
  'sa-east': 'South America',
  'ap-south': 'Asia Pacific',
};

export const WIZARD_STEP_IDS: WizardStepId[] = ['basics', 'resources', 'admin', 'repository', 'review'];

export const STEP_FIELDS: Record<WizardStepId, (keyof CreateProjectValues)[]> = {
  basics: ['name', 'odoo_version', 'agent_pk'],
  resources: ['production_workers'],
  admin: ['admin_email', 'admin_password', 'timezone', 'language'],
  repository: [],
  review: [],
};

export const CREATE_PROJECT_START: CreateProjectValues = {
  name: '',
  agent_pk: '',
  odoo_version: '',
  timezone: 'UTC',
  language: 'en_US',
  admin_email: '',
  admin_password: '',
  production_workers: 1,
};

export const WIDE = 'hidden lg:table-cell';

export const HEADS: ListHead[] = [
  { key: 'name', width: 'w-[30%] lg:w-[26%]' },
  { key: 'odoo', width: `${WIDE} w-[9%]` },
  { key: 'server', width: `${WIDE} w-[17%]` },
  { key: 'production', width: 'w-[46%] lg:w-[32%]' },
  { key: 'alerts', width: 'w-[12%] lg:w-[8%]' },
];

export const SORTS: ProjectSort[] = ['recent', 'name', 'problems'];

export const LAYOUTS: ProjectListLayout[] = ['grid', 'list'];

export const LAYOUT_ICONS: Record<ProjectListLayout, string> = { grid: 'lucideLayoutGrid', list: 'lucideList' };

/** Up to this many projects, the list shows no search or filters. */
export const FEW_PROJECTS = 6;

export const LONG_SHA = 12;

export const ODOO_VERSIONS_STALE_MS = 10 * 60_000;

export const OVERVIEW_STALE_MS = 60_000;

export const SUMMARIES_STALE_MS = 60_000;

export const DEPLOY_KEY_STALE_MS = 30_000;

export const CANDIDATES_STALE_MS = 5 * 60_000;

export const SEARCH_STALE_MS = 60_000;

export const ACTIVITY_BUSY_POLL_MS = 4000;

export const ACTIVITY_IDLE_POLL_MS = 15_000;

export const JOB_POLL_MS = 4000;

export const SEARCH_DELAY_MS = 350;

export const SEARCH_MIN_LENGTH = 2;

export const CANDIDATES_SHOWN = 50;

