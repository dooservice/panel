import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { OrgRole } from '@core/session/session.model';
import { Badge } from './badge';
import { ROLE_BADGE_VARIANTS } from './ui.constants';

/** A project role is one of the organization's. */
@Component({
  selector: 'ds-role-badge',
  imports: [TranslatePipe, Badge],
  template: `<ds-badge [variant]="variant()">{{ labelKey() | translate }}</ds-badge>`,
})
export class RoleBadge {
  readonly role = input.required<OrgRole>();

  protected readonly variant = computed(() => ROLE_BADGE_VARIANTS[this.role()]);
  protected readonly labelKey = computed(() => `orgs:roles.${this.role()}`);
}
