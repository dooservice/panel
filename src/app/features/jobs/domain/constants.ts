export const PAGE = 50;

export const ALL = 'all';

export const STATUSES = ['running', 'queued', 'completed', 'failed'] as const;

export const NAMED_KINDS = [
  'env.provision',
  'env.clone',
  'env.rebuild',
  'env.rollback',
  'env.renew_image',
  'env.delete',
  'git.pull',
  'submodule.sync',
  'agent.update',
  'backup.create',
  'backup.restore',
  'project.create',
] as const;

export const OPEN_JOBS_BUSY_POLL_MS = 4000;

export const OPEN_JOBS_IDLE_POLL_MS = 30_000;

export const JOB_POLL_MS = 2000;

export const HISTORY_POLL_MS = 30_000;
