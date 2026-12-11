import { Component, input, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import type { ConsentOrg } from '../domain/ai.model';

@Component({
  selector: 'ds-consent-org-select',
  imports: [BrnPopoverContent, BrnSelectValue, TranslatePipe, Select, SelectContent, SelectItem, SelectTrigger],
  template: `
    <ds-select [value]="value()" [itemToString]="orgName" (valueChange)="choose($event)">
      <button dsSelectTrigger type="button" class="w-full" [attr.aria-label]="'ai:consent.organization' | translate">
        <span brnSelectValue></span>
      </button>
      <ds-select-content *brnPopoverContent>
        @for (org of orgs(); track org.id) {
          <ds-select-item [value]="org.id">{{ org.name }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
  `,
  host: { class: 'block' },
})
export class ConsentOrgSelect {
  readonly orgs = input.required<ConsentOrg[]>();
  readonly value = input.required<string>();
  readonly changed = output<string>();

  protected readonly orgName = (orgId: string): string => this.orgs().find(org => org.id === orgId)?.name ?? '';

  protected choose(orgId: string | null | undefined): void {
    if (orgId) {
      this.changed.emit(orgId);
    }
  }
}
