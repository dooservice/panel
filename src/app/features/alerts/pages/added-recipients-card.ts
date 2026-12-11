import { Component, inject, input, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Audience } from '../data/audience';
import type { AlertLevel, AlertRecipient } from '../domain/alert.model';
import { AddedRecipientRow } from '../ui/added-recipient-row';
import { LevelSelect } from '../ui/level-select';

@Component({
  selector: 'ds-added-recipients-card',
  imports: [
    FormField, FormRoot, NgIcon, TranslatePipe, FieldErrorPipe, Button,
    Input, InputField, AddedRecipientRow, LevelSelect,
  ],
  viewProviders: [provideIcons({ lucidePlus })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title font-sans text-base font-semibold">{{ 'alerts:audience.added' | translate }}</h3>
        <p class="card-description">{{ 'alerts:audience.addedHint' | translate }}</p>
      </div>
      <div class="card-content space-y-4 p-0">
        <div class="divide-y divide-border">
          @for (recipient of added(); track recipient.id) {
            <ds-added-recipient-row
              [recipient]="recipient"
              (levelChange)="change.mutate({ id: recipient.id, level: $event })"
              (removed)="remove.mutate(recipient.id)"
            />
          }
        </div>
        <form class="flex flex-wrap items-start gap-2 border-t border-border px-6 py-4" novalidate [formRoot]="inviteForm">
          <ds-input-field class="min-w-56 flex-1" [error]="inviteForm.email | fieldError">
            <input
              dsInput
              type="email"
              [placeholder]="'alerts:audience.emailPlaceholder' | translate"
              [formField]="inviteForm.email"
            />
          </ds-input-field>
          <ds-level-select [value]="level()" (changed)="level.set($event)" />
          <button dsButton type="submit" [loading]="add.isPending()">
            <ng-icon name="lucidePlus" size="1rem" />
            {{ 'alerts:audience.add' | translate }}
          </button>
        </form>
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class AddedRecipientsCard {
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);
  private readonly audience = inject(Audience);

  readonly added = input.required<AlertRecipient[]>();

  protected readonly add = this.audience.add();
  protected readonly change = this.audience.change();
  protected readonly remove = this.audience.remove();
  protected readonly level = signal<AlertLevel>('all');
  private readonly invite = signal({ email: '' });

  protected readonly inviteForm = form(this.invite, path => {
    validateStandardSchema(path.email, this.schemas.email);
  }, {
    submission: { action: () => this.sendInvitation() },
  });

  /** A refusal the API does not tie to the email is shown as a toast. */
  private async sendInvitation(): Promise<TreeValidationResult> {
    const email = this.invite().email.trim();
    try {
      await this.add.mutateAsync({ email, level: this.level(), language: this.translations.language() });
      this.inviteForm().reset({ email: '' });
      toast(this.translations.translate('alerts:audience.invited', { email }));
      return undefined;
    } catch (error) {
      const fieldErrors = this.serverErrors.of(error, this.inviteForm);
      if (fieldErrors.length === 0) {
        toast.error(this.failures.messageOf(error, this.translations.translate('alerts:audience.addFailed')));
      }
      return fieldErrors;
    }
  }
}
