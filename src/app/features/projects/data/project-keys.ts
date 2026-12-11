/** Other areas refresh every project by `ProjectKeys.all`. */
export class ProjectKeys {
  static readonly all = ['projects'] as const;

  static list(orgId: string) {
    return ['projects', orgId] as const;
  }

  static nameCheck(name: string, orgId: string, agentPk: string) {
    return ['projects', 'check-name', name, orgId, agentPk] as const;
  }
}
