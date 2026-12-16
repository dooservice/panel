import { MANAGING_ROLES } from '@core/session/session.constants';
import type { NewInvitation } from './invitation.model';
import type { OrgRole, OrgTabLink } from './orgs.model';

/** The roles an owner or admin can give; ownership is never handed out here. */
export const ASSIGNABLE_ROLES: OrgRole[] = ['viewer', 'developer', 'admin'];

export const EMPTY_INVITE: NewInvitation = { email: '', role: 'viewer' };

/** How many places a backup can be kept are shown, built or not. */
export const PLACES_SHOWN = 3;

export const DEFAULT_STORAGE_REGION = 'us-east-1';

export const ORG_TABS: OrgTabLink[] = [
  { id: 'general', path: '/organization/settings', icon: 'lucideBuilding2', roles: MANAGING_ROLES },
  { id: 'members', path: '/organization/members', icon: 'lucideUsers', roles: null },
  { id: 'activity', path: '/organization/activity', icon: 'lucideHistory', roles: ['owner'] },
];

export const AUDIT_PAGE = 50;

/** What an AI agent read or changed; the entry names the tool it used. */
export const AI_TOOL_CALLED = 'mcp.tool_called';

/** The activity filter's value that shows every action. */
export const EVERY_ACTION = 'all';

export const AUDIT_ACTIONS = [
  'member.added',
  'member.role_changed',
  'member.access_changed',
  'member.removed',
  'invitation.sent',
  'invitation.revoked',
  'invitation.accepted',
  'org.deleted',
  'project.created',
  'project.deleted',
  'project.locked',
  'project.unlocked',
  'github.repository_linked',
  'environment.cloned',
  'environment.deleted',
  'environment.restored',
  'deployment.rolled_back',
  'backup.download_issued',
  'backup.uploaded',
  'backup_storage.saved',
  'backup_storage.removed',
  'connect.signed_in',
  'console.production_opened',
  'console.policy_changed',
  'server.enrolled',
  'server.removed',
  'mcp.connected',
  'mcp.disconnected',
  'mcp.policy_changed',
  'mcp.tool_called',
  'mcp.proposed',
  'mcp.proposal_approved',
  'mcp.proposal_rejected',
] as const;
