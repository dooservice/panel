import type { Api } from '@core/http/api-schemas';
import type { Deployment, Environment } from '@features/environments';
import type { Project } from '@features/projects';
import type { BadgeVariant } from '@shared/ui/badge';

export type ProjectSummary = Api<'ProjectSummaryResponse'>;
export type OdooVersionList = Api<'OdooVersionsResponse'>;
export type ProjectDeployKey = Api<'DeployKeyResponse'>;
export type KeysResynced = Api<'KeysResyncedResponse'>;

export type ProjectOverview = Omit<Api<'ProjectOverviewResponse'>, 'project'> & { project: Project };

export interface ProjectRow {
  project: Project;
  summary: ProjectSummary | null;
  server: string;
  alerts: number;
}

export interface LastCommit {
  deployment: Deployment;
  environment: Environment;
  sha: string;
  shortSha: string;
  title: string;
  projectId: string;
}

export type ProjectSort = 'recent' | 'name' | 'problems';

export type ProjectListLayout = 'grid' | 'list';

/** Kept in the address. */
export interface ProjectsView {
  search: string;
  version: string;
  server: string;
  sort: ProjectSort;
  layout: ProjectListLayout;
}

export type RememberedView = Partial<Pick<ProjectsView, 'sort' | 'layout'>>;

export interface StateLook {
  key: string;
  variant: BadgeVariant;
}

export interface ListHead {
  key: string;
  width: string;
}

export interface ProjectFact {
  key: string;
  value: string;
}
