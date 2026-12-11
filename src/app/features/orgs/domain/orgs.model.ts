import type { Api } from '@core/http/api-schemas';
import type { Organization, OrgRole } from '@core/session/session.model';

export type { Organization, OrgRole };

export type ProjectScope = Api<'ProjectScope'>;

export type OrgTab = 'general' | 'members' | 'activity';

export interface OrgTabLink {
  id: OrgTab;
  path: string;
  icon: string;
  /** The roles that see it; `null` for every member. */
  roles: readonly OrgRole[] | null;
}

export type OrgMember = Required<Api<'OrgMemberResponse'>>;

export interface MemberRoleChange {
  userId: string;
  role: OrgRole;
}

export interface MemberProjectsChange {
  userId: string;
  scope: ProjectScope;
  projectIds: string[];
  productionConsole: boolean;
}

export interface OrgNameValues {
  name: string;
}
