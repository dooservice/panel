import type { OrgRole } from './session.model';

export const SESSION_KEY = ['auth', 'session'] as const;

/** The organizations' list; its own key, so refreshing it leaves each organization's data alone. */
export const ORGANIZATIONS_KEY = ['orgs', 'list'] as const;

export const ACTIVE_ORG_STORAGE_KEY = 'dooservice.active-org';

export const MANAGING_ROLES: readonly OrgRole[] = ['owner', 'admin'];

export const ORGANIZATIONS_STALE_MS = 5 * 60_000;
