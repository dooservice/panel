/** Live notices refresh queries by these keys. */
export class WorkspaceKeys {
  static readonly odooVersions = ['odoo-versions'] as const;
  static readonly projectKeys = ['project-keys'] as const;
  static readonly submodules = ['submodules'] as const;

  static deployKey(projectId: string) {
    return ['project-keys', 'deploy-key', projectId] as const;
  }

  static overview(projectId: string) {
    return ['project-overview', projectId] as const;
  }

  static summaries(orgId: string) {
    return ['projects', 'summaries', orgId] as const;
  }

  static projectSubmodules(projectId: string) {
    return ['submodules', projectId] as const;
  }

  static environmentSubmodules(projectId: string, environmentId: string) {
    return ['submodules', projectId, environmentId] as const;
  }
}
