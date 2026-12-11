/** The cache keys of the servers: an organization's list, each server and its readings sit under `servers(orgId)`. */
export class AgentKeys {
  static servers(orgId: string) {
    return ['agents', orgId] as const;
  }

  static placement(orgId: string) {
    return ['agents', 'placement', orgId] as const;
  }
}
