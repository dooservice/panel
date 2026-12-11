/** Live notices refresh the cache by these keys. */
export class EnvironmentKeys {
  static readonly all = ['environments'] as const;

  static list(projectId: string) {
    return ['environments', projectId] as const;
  }

  static backups(projectId: string, environmentId: string) {
    return ['backups', projectId, environmentId] as const;
  }

  static deployments(projectId: string, environmentId: string) {
    return ['deployments', projectId, environmentId] as const;
  }

  static deploymentCommits(projectId: string, environmentId: string, base: string | null, head: string | null) {
    return ['deployment-commits', projectId, environmentId, base, head] as const;
  }

  static logs(projectId: string, environmentId: string) {
    return ['logs', projectId, environmentId] as const;
  }

  static pullRequests(projectId: string, environmentId: string) {
    return ['console', 'pull-requests', projectId, environmentId] as const;
  }

  static consolePolicy(orgId: string) {
    return ['console', 'policy', orgId] as const;
  }

  static consoleBackup(sessionId: string | null) {
    return ['console', 'backup', sessionId] as const;
  }
}
