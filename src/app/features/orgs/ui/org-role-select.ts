import { Component, booleanAttribute, inject, input, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { ASSIGNABLE_ROLES } from '../domain/constants';
import type { OrgRole } from '../domain/orgs.model';

/** `compact` fits it in a member's row. */
@Component({
  selector: 'ds-org-role-select',
  imports: [BrnPopoverContent, BrnSelectValue, TranslatePipe, Select, SelectContent, SelectItem, SelectTrigger],
  template: `
    <ds-select [value]="role()" [disabled]="disabled()" [itemToString]="roleName" (valueChange)="choose($event)">
      <button dsSelectTrigger type="button" [class]="compact() ? 'h-8 w-36 text-xs' : ''"><span brnSelectValue></span></button>
      <ds-select-content *brnPopoverContent>
        @for (option of roles; track option) {
          <ds-select-item [value]="option">{{ 'orgs:roles.' + option | translate }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
  `,
  host: { class: 'block' },
})
export class OrgRoleSelect {
  private readonly translations = inject(Translations);

  readonly role = input.required<OrgRole>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly compact = input(false, { transform: booleanAttribute });
  readonly roleChange = output<OrgRole>();

  protected readonly roles = ASSIGNABLE_ROLES;
  protected readonly roleName = (role: OrgRole): string => this.translations.translate(`orgs:roles.${role}`);

  protected choose(role: OrgRole | null | undefined): void {
    if (role) {
      this.roleChange.emit(role);
    }
  }
}
