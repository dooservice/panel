import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import type { EnvWizard } from '../domain/env-wizard';
import { NeutralizeField } from './neutralize-field';

@Component({
  selector: 'ds-settings-step',
  imports: [TranslatePipe, Input, InputField, NeutralizeField],
  template: `
    <ds-neutralize-field [value]="wizard().draft().neutralize" [realData]="!blank()" (valueChange)="wizard().change({ neutralize: $event })" />
    @if (blank()) {
      <ds-input-field
        for="admin_email"
        [label]="'environments:provisionDialog.adminEmail' | translate"
        [error]="wizard().badEmail() ? ('environments:wizard.badEmail' | translate) : ''"
      >
        <input
          #email
          dsInput
          id="admin_email"
          type="email"
          placeholder="admin@example.com"
          [value]="wizard().draft().adminEmail"
          (input)="wizard().change({ adminEmail: email.value })"
        />
      </ds-input-field>
      <ds-input-field for="admin_password" [label]="'environments:provisionDialog.adminPassword' | translate">
        <input
          #password
          dsInput
          id="admin_password"
          type="password"
          placeholder="••••••••"
          [value]="wizard().draft().adminPassword"
          (input)="wizard().change({ adminPassword: password.value })"
        />
      </ds-input-field>
    }
  `,
  host: { class: 'block space-y-4' },
})
export class SettingsStep {
  readonly wizard = input.required<EnvWizard>();

  protected readonly blank = computed(() => this.wizard().draft().data.source === 'blank');
}
