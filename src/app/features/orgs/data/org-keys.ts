/** The cache keys of the organizations' data; live notices and other areas refresh by them. */
export class OrgKeys {
  static members(orgId: string) {
    return ['orgs', orgId, 'members'] as const;
  }

  static invitations(orgId: string) {
    return ['orgs', orgId, 'invitations'] as const;
  }

  static storage(orgId: string) {
    return ['orgs', orgId, 'backup-storage'] as const;
  }

  static audit(orgId: string, action: string) {
    return ['orgs', orgId, 'audit', action] as const;
  }

  static invitation(token: string) {
    return ['invitation', token] as const;
  }
}
