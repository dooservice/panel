import type { StatusTone } from '@shared/ui/status-dot';
import type { BackupKind, BackupOrigin, BackupStatus, BackupWhere, NewBackupValues } from './backup.model';
import type { ConsoleTool } from './console.model';
import type { DeploymentStatus } from './deployment.model';
import type { EnvMode, EnvTabId, PowerAction, ProgressMode, ProvisionState, ShownState } from './environment.model';
import type { BranchChoice, BranchMode, EnvDraft } from './wizard.model';

export const HOUR_MS = 3_600_000;

export const ENVIRONMENTS_STALE_MS = 30_000;

/** How often the environments are read again when no live notice refreshes them. */
export const ENVIRONMENTS_POLL_MS = 120_000;

export const BACKUPS_STALE_MS = 30_000;

export const DEPLOYMENTS_STALE_MS = 15_000;

export const LOG_TAIL = 300;

export const LOGS_POLL_MS = 5000;

export const CONSOLE_BACKUP_POLL_MS = 5000;

export const PROVISION_POLL_MS = 10_000;

export const CLOSE_DONE_AFTER_MS = 1500;

/** Backups the data-source picker shows before "show all". */
export const SHOWN = 3;

export const BACKUPS_PAGE = 50;

export const WINDOWS = ['daily', 'weekly', 'monthly'] as const;

export const PLACE_ICONS: Record<BackupWhere, string> = {
  server: 'lucideServer',
  primary: 'lucideCloud',
  vault: 'lucideLock',
  own: 'lucideHardDrive',
};

export const PLACES: BackupWhere[] = ['server', 'primary', 'vault'];

export const ORIGINS: Exclude<BackupOrigin, ''>[] = ['server', 'primary', 'vault'];

export const PRE_DEPLOY_HOURS = { production: 24, development: 6 };

export const MANUAL_KEPT = { production: 3, development: 2 };

export const WINDOW_ORDER = ['monthly', 'weekly', 'daily'] as const;

/** A restore check that ran less than this long ago counts for this week. */
export const CHECK_WEEK_MS = 6 * 86_400_000;

export const STATUS_TONES: Record<BackupStatus, StatusTone> = {
  completed: 'good',
  in_progress: 'busy',
  failed: 'bad',
  dropped: 'idle',
};

export const DEPLOYMENT_TONES: Record<DeploymentStatus, StatusTone> = {
  success: 'good',
  failed: 'bad',
  rolled_back: 'warn',
  dropped: 'idle',
};

/** The value the fork-from select uses for "the usual branch". */
export const FROM_USUAL = '__usual__';

export const BRANCH_MODES: BranchMode[] = ['default', 'existing', 'new'];

const DEFAULT_BRANCH: BranchChoice = { mode: 'default', branch: '', sourceBranch: '' };

export const PROVISION_START: EnvDraft = {
  branch: DEFAULT_BRANCH, data: { source: 'blank', backupId: '' }, neutralize: true, adminEmail: '', adminPassword: '',
};

export const CLONE_START: EnvDraft = {
  branch: { mode: 'new', branch: 'development', sourceBranch: '' }, data: { source: 'current', backupId: '' },
  neutralize: true, adminEmail: '', adminPassword: '',
};

/** Environments the sidebar lets a person add: production comes with the project. */
export const ADDABLE_MODES: EnvMode[] = ['development'];

export const CLONE_CAPABILITY = 'clone/from-backup';

export const CONNECT_CAPABILITY = 'connect/1';

export const PRODUCTION_CAPABILITY = 'console/production/1';

export const TOOLS: ConsoleTool[] = ['shell', 'claude', 'opencode'];

export const PULL_REQUESTS_REFRESH_MS = 30_000;

/** The escape sequence a tool in the terminal uses to announce a sign-in page. */
export const OSC_ANNOUNCE = 9;

export const RENEW_BEFORE_EXPIRY_MS = 5 * 60_000;

export const RENEW_AT_LEAST_EVERY_MS = 30_000;

/** Each output message starts with the offset of its first byte, as two 32-bit numbers. */
export const OFFSET_HEADER_BYTES = 8;

export const ACK_EVERY_BYTES = 32 * 1024;

export const ACK_AFTER_MS = 150;

export const PING_EVERY_MS = 15_000;

export const CONSOLE_STORAGE_PREFIX = 'dooservice.console.';

export const TERMINAL_OPTIONS = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: 13,
  cursorBlink: true,
  scrollback: 5000,
  theme: { background: '#09090b', foreground: '#d4d4d8', cursor: '#d4d4d8' },
};

/**
 * Terminal output is untrusted: links open only on click, over https, and sign-in pages only from
 * known providers.
 */
export const LOGIN_HOSTS = new Set([
  'console.anthropic.com',
  'claude.ai',
  'platform.claude.com',
  'claude.com',
  'auth.openai.com',
]);

/** A 95th percentile response time from this many milliseconds on is shown as slow. */
export const SLOW_P95_MS = 2000;

export const PROVISION_IDLE: ProvisionState = {
  status: 'idle', jobId: null, stage: '', stages: [], pct: 0, error: undefined,
};

/** Jobs too short to warn that they take minutes. */
export const QUICK_PROGRESS: ProgressMode[] = ['start', 'stop', 'delete'];

export const ENV_TAB_ICONS: Record<EnvTabId, string> = {
  overview: 'lucideInfo',
  addons: 'lucideBlocks',
  logs: 'lucideScrollText',
  console: 'lucideTerminal',
  backups: 'lucideDatabaseBackup',
  deployments: 'lucideGitCommitHorizontal',
  settings: 'lucideSettings2',
};

export const ENV_TAB_IDS: EnvTabId[] = ['overview', 'addons', 'deployments', 'logs', 'console', 'backups', 'settings'];

export const NEW_BACKUP: NewBackupValues = { backupType: 'full', description: '' };

export const BACKUP_KINDS: BackupKind[] = ['full', 'database'];

export const BACKUP_DESCRIPTION_MAX = 120;

export const DOMAIN_STEPS = ['domain.step1', 'domain.step2', 'domain.step3', 'domain.step4'];

export const RUNTIME_TONES = {
  running: { dot: 'bg-emerald-500', text: 'text-emerald-700', box: 'border-brand-teal/20 bg-brand-teal-light' },
  stopped: { dot: 'bg-zinc-400', text: 'text-muted-foreground', box: 'border-border dark:border-zinc-700 bg-muted dark:bg-zinc-800' },
  provisioning: { dot: 'bg-amber-500', text: 'text-amber-700', box: 'border-brand-orange/20 bg-brand-orange-light' },
  starting: { dot: 'bg-amber-500', text: 'text-amber-700', box: 'border-brand-orange/20 bg-brand-orange-light' },
  stopping: { dot: 'bg-amber-500', text: 'text-amber-700', box: 'border-brand-orange/20 bg-brand-orange-light' },
  restarting: { dot: 'bg-amber-500', text: 'text-amber-700', box: 'border-brand-orange/20 bg-brand-orange-light' },
  failed: { dot: 'bg-red-500', text: 'text-red-700', box: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20' },
} as const;

export const POWER_ACTIONS: Record<PowerAction, { shown: ShownState; failedKey: string }> = {
  start: { shown: 'starting', failedKey: 'environments:overview.startFailed' },
  stop: { shown: 'stopping', failedKey: 'environments:overview.stopFailed' },
  restart: { shown: 'restarting', failedKey: 'environments:overview.restartFailed' },
};
