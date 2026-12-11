import { DeploymentFacts } from '@features/environments';
import type { Project } from '@features/projects';
import { REGION_LABELS } from './constants';
import type { LastCommit, ProjectRow } from './workspace.model';

export class ProjectRowFacts {
  static lastCommit(row: ProjectRow): LastCommit | null {
    const deployment = row.summary?.deployment ?? null;
    const environment = row.summary?.environment ?? null;
    if (!deployment || !environment) {
      return null;
    }
    const { project } = row;
    const sha = DeploymentFacts.takenCommit(deployment);
    return {
      deployment,
      environment,
      sha,
      shortSha: DeploymentFacts.shortSha(sha),
      title: deployment.commit ? DeploymentFacts.commitTitle(deployment.commit.message) : '',
      projectId: project.id,
    };
  }

  static region(project: Project): string {
    return REGION_LABELS[project.region] ?? project.region;
  }

  /** Production's main domain, or '' while it has none. */
  static domain(row: ProjectRow): string {
    return row.summary?.environment?.config.primary_domain ?? '';
  }
}
