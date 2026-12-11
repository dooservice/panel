import type { Api } from '@core/http/api-schemas';

/** The permissions the panel checks; the server sends the full list as plain strings. */
export type Permission =
  | 'project:update'
  | 'project:delete'
  | 'environment:create'
  | 'environment:operate'
  | 'environment:delete'
  | 'environment:console'
  | 'environment:console:production'
  | 'domain:manage'
  | 'backup:create'
  | 'backup:download'
  | 'backup:restore'
  | 'deployment:rollback'
  | 'submodule:read'
  | 'submodule:manage';

/** A project as the API sends it, with its permissions narrowed to those the panel checks. */
export type Project = Omit<Api<'ProjectResponse'>, 'permissions'> & { permissions: Permission[] };

export type CreateProjectPayload = Api<'CreateProjectRequest'>;

export type ProjectCreated = Api<'CreateProjectResponse'>;

export interface ProjectPlacement {
  orgId?: string;
  agentPk?: string;
}

export type ProjectTab = 'environments' | 'resources' | 'alerts';

/** `path` is under `/projects/<id>`. */
export interface ProjectTabLink {
  id: ProjectTab;
  path: string;
  icon: string;
}

export type ChoiceState = 'on' | 'off' | 'partial';
