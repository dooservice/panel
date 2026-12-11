import type { Deployment, RepoCommit } from './deployment.model';

const SHORT_SHA = 7;

export class DeploymentFacts {
  /** The commit the environment ended on, or the one it stayed on. */
  static takenCommit(deployment: Deployment): string {
    return deployment.commit_after ?? deployment.commit_before ?? '';
  }

  static commitTitle(message: string): string {
    return message.split('\n', 1)[0].trim();
  }

  static shortSha(sha: string | null): string {
    return sha?.slice(0, SHORT_SHA) ?? '';
  }

  static author(commit: RepoCommit | null | undefined): string {
    return commit?.author_name || commit?.author_login || '';
  }

  static commitUrl(repo: string | null, sha: string, kept?: string): string | null {
    if (kept) {
      return kept;
    }
    return repo && sha ? `https://github.com/${repo}/commit/${sha}` : null;
  }

  static compareUrl(repo: string | null, base: string | null, head: string | null): string | null {
    return repo && base && head && base !== head ? `https://github.com/${repo}/compare/${base}...${head}` : null;
  }
}
