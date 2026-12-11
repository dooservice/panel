/** An organization's open alerts and history sit under `of(orgId)`. */
export class AlertKeys {
  static of(orgId: string) {
    return ['alerts', orgId] as const;
  }
}
