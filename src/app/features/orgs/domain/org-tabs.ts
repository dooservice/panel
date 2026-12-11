import { ORG_TABS } from './constants';
import type { Organization, OrgTabLink } from './orgs.model';

/** The organization's tabs the person's role may open; the first is where its settings start. */
export class OrgTabs {
  static of(org: Organization): OrgTabLink[] {
    return ORG_TABS.filter(tab => !tab.roles || tab.roles.includes(org.role));
  }
}
