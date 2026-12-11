import { Component, computed, inject, linkedSignal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Account } from '../data/account';
import type { ProfileValues } from '../domain/auth.model';

/** The email cannot change. */
@Component({
  selector: 'ds-profile-card',
  imports: [FormField, FormRoot, TranslatePipe, FieldErrorPipe, Button, Input, InputField],
  template: `
    <form [formRoot]="form">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">{{ 'settings:profile.title' | translate }}</h3>
        </div>
        <div class="card-content px-0 space-y-4 divide-y divide-zinc-100">
          <div class="space-y-4 px-6">
            <ds-input-field for="email" [label]="'settings:profile.email' | translate" [helper]="'settings:profile.emailHelper' | translate">
              <input dsInput id="email" type="email" [value]="email()" readonly />
            </ds-input-field>
            <ds-input-field for="display_name" [label]="'settings:profile.displayName' | translate" [error]="form.display_name | fieldError">
              <input dsInput id="display_name" [formField]="form.display_name" />
            </ds-input-field>
          </div>
        </div>
        <div class="card-footer">
          <button dsButton type="submit" [loading]="update.isPending()" [disabled]="!canSave()">{{ 'settings:profile.saveChanges' | translate }}</button>
        </div>
      </div>
    </form>
  `,
  host: { class: 'block' },
})
export class ProfileCard {
  private readonly session = inject(Session);
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);

  protected readonly update = inject(Account).updateProfile();
  protected readonly email = computed(() => this.session.user()?.email ?? '');
  private readonly profile = linkedSignal<ProfileValues>(() => ({ display_name: this.session.user()?.display_name ?? '' }));
  protected readonly canSave = computed(() => {
    const name = this.profile().display_name;
    return name.trim() !== '' && name !== this.session.user()?.display_name;
  });

  protected readonly form = form(this.profile, path => {
    validateStandardSchema(path.display_name, this.schemas.displayName);
  }, {
    submission: { action: () => this.save() },
  });

  private async save(): Promise<TreeValidationResult> {
    try {
      await this.update.mutateAsync({ display_name: this.profile().display_name.trim() });
      return undefined;
    } catch (error) {
      return this.serverErrors.of(error, this.form);
    }
  }
}
