import { Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Security } from '../data/security';
import type { ChangePasswordPayload } from '../domain/auth.model';

const EMPTY_PASSWORDS: ChangePasswordPayload = { current_password: '', new_password: '' };

/** An account that signs in with Google or GitHub is offered to set a password. */
@Component({
  selector: 'ds-password-card',
  imports: [FormField, FormRoot, RouterLink, TranslatePipe, FieldErrorPipe, Button, Input, InputField],
  template: `
    @if (hasPassword()) {
      <form [formRoot]="form">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">{{ 'settings:password.title' | translate }}</h3>
          </div>
          <div class="card-content grid gap-4 sm:grid-cols-2">
            <ds-input-field for="current_password" [label]="'settings:password.current' | translate" [error]="form.current_password | fieldError">
              <input dsInput id="current_password" type="password" autocomplete="current-password" [formField]="form.current_password" />
            </ds-input-field>
            <ds-input-field for="new_password" [label]="'settings:password.new' | translate" [error]="form.new_password | fieldError">
              <input dsInput id="new_password" type="password" autocomplete="new-password" [formField]="form.new_password" />
            </ds-input-field>
          </div>
          <div class="card-footer">
            <button dsButton type="submit" [loading]="change.isPending()">{{ 'settings:password.submit' | translate }}</button>
          </div>
        </div>
      </form>
    } @else {
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">{{ 'settings:password.title' | translate }}</h3>
        </div>
        <div class="card-content">
          <p class="text-sm text-muted-foreground">
            {{ 'settings:password.none' | translate }}
            <a routerLink="/forgot-password" class="font-medium text-brand-teal hover:text-brand-teal-dark">{{ 'settings:password.setOne' | translate }}</a>
          </p>
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
})
export class PasswordCard {
  private readonly session = inject(Session);
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);
  private readonly failures = inject(FailureTexts);

  protected readonly change = inject(Security).changePassword();
  protected readonly hasPassword = computed(() => this.session.user()?.has_password ?? false);

  private readonly passwords = signal(EMPTY_PASSWORDS);
  protected readonly form = form(this.passwords, path => {
    validateStandardSchema(path.current_password, this.schemas.givenPassword);
    validateStandardSchema(path.new_password, this.schemas.newPassword);
  }, {
    submission: { action: () => this.save() },
  });

  /** A refusal the API does not tie to a field is shown on the current password. */
  private async save(): Promise<TreeValidationResult> {
    try {
      await this.change.mutateAsync(this.passwords());
      this.form().reset(EMPTY_PASSWORDS);
      return undefined;
    } catch (error) {
      const fieldErrors = this.serverErrors.of(error, this.form);
      return fieldErrors.length > 0
        ? fieldErrors
        : [{ fieldTree: this.form.current_password, kind: 'server', message: this.failures.ofError(error).message }];
    }
  }
}
