import { MANAGING_ROLES } from '@core/session/session.constants';
import type { OrgRole } from './orgs.model';

export class OrgRules {
  /** Only an owner touches an owner. */
  static canManage(actor: OrgRole, target: OrgRole): boolean {
    if (!MANAGING_ROLES.includes(actor)) {
      return false;
    }
    return target !== 'owner' || actor === 'owner';
  }

  static isScoped(role: OrgRole): boolean {
    return role === 'developer' || role === 'viewer';
  }
}
