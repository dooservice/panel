/** The cache keys of the AI connections' data; revoking a grant refreshes everything under `all`. */
export class AiKeys {
  static readonly all = ['ai'] as const;
  static readonly grants = ['ai', 'grants'] as const;
  static readonly odoo = ['ai', 'odoo'] as const;
  static readonly waiting = ['ai', 'proposals'] as const;

  static request(requestId: string) {
    return ['ai', 'request', requestId] as const;
  }

  static org(orgId: string) {
    return ['ai', 'org', orgId] as const;
  }

  static proposal(proposalId: string) {
    return ['ai', 'proposal', proposalId] as const;
  }
}
