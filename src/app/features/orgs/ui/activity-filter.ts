import { Component, inject, model } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { AUDIT_WORDING } from '@app/extensions';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { AuditTexts } from '../domain/audit-texts';
import { AUDIT_ACTIONS, EVERY_ACTION } from '../domain/constants';

@Component({
  selector: 'ds-activity-filter',
  imports: [BrnPopoverContent, BrnSelectValue, TranslatePipe, Select, SelectContent, SelectItem, SelectTrigger],
  template: `
    <ds-select [value]="action()" [itemToString]="actionName" (valueChange)="choose($event)">
      <button dsSelectTrigger type="button" [attr.aria-label]="'orgs:activity.filter' | translate"><span brnSelectValue></span></button>
      <ds-select-content *brnPopoverContent>
        <ds-select-item [value]="everyAction">{{ 'orgs:activity.everyAction' | translate }}</ds-select-item>
        @for (name of actions; track name) {
          <ds-select-item [value]="name">{{ actionName(name) }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
  `,
  host: { class: 'block sm:w-64' },
})
export class ActivityFilter {
  private readonly translations = inject(Translations);
  private readonly texts = inject(AuditTexts);

  readonly action = model.required<string>();

  protected readonly everyAction = EVERY_ACTION;
  protected readonly actions = [...AUDIT_ACTIONS, ...(AUDIT_WORDING?.actions ?? [])];
  protected readonly actionName = (name: string): string => name === EVERY_ACTION
    ? this.translations.translate('orgs:activity.everyAction')
    : this.texts.actionName(name);

  protected choose(action: string | null | undefined): void {
    if (action) {
      this.action.set(action);
    }
  }
}
