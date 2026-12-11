import { Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, validateStandardSchema } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { FieldSchemas } from '@core/forms/field-schemas';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { OtpInput } from '@shared/ui/otp-input';
import { RichText } from '@shared/ui/rich-text';
import { Arrival } from '../data/arrival';
import { GuestAccess } from '../data/guest-access';
import type { NewPasswordValues } from '../domain/auth.model';
import { PasswordRules } from '../domain/password-rules';
import { SecondFactorCode } from '../domain/second-factor-code';
import { AuthLayout } from '../ui/auth-layout';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';

/** For the email the previous page asked about. */
@Component({
  selector: 'ds-reset-password',
  imports: [
    FormField, FormRoot, RouterLink, TranslatePipe, Button, Input, InputField, OtpInput, RichText, AuthLayout,
    FieldErrorPipe,
  ],
  template: `
    <ds-auth-layout [title]="'auth:resetPassword.title' | translate">
      <p class="text-sm text-neutral-500 text-center mb-6" dsRichText="auth:resetPassword.description" [values]="emailValues"></p>
      <form class="space-y-5" [formRoot]="resetForm">
        <div class="space-y-2">
          <p class="text-xs font-medium text-neutral-600 text-center">{{ 'auth:resetPassword.code' | translate }}</p>
          <ds-otp-input [disabled]="reset.isPending()" [(code)]="code" />
        </div>
        <ds-input-field for="new_password" [label]="'auth:newPassword' | translate" [error]="resetForm.new_password | fieldError">
          <input dsInput id="new_password" type="password" placeholder="••••••••" autocomplete="new-password" [formField]="resetForm.new_password" />
        </ds-input-field>
        <ds-input-field for="confirm_password" [label]="'auth:confirmPassword' | translate" [error]="resetForm.confirm_password | fieldError">
          <input dsInput id="confirm_password" type="password" placeholder="••••••••" autocomplete="new-password" [formField]="resetForm.confirm_password" />
        </ds-input-field>
        <button dsButton type="submit" class="w-full" [loading]="reset.isPending()" [disabled]="!complete()">
          {{ 'auth:resetPassword.submit' | translate }}
        </button>
      </form>
      <span action>
        <a class="text-sm text-neutral-500 hover:text-neutral-700 transition-colors" routerLink="/sign-in">
          {{ 'auth:verifyEmail.backToSignIn' | translate }}
        </a>
      </span>
    </ds-auth-layout>
  `,
})
export class ResetPassword {
  private readonly schemas = inject(FieldSchemas);
  private readonly passwordRules = inject(PasswordRules);

  private readonly email = inject(Arrival).email();
  protected readonly emailValues = { email: this.email };
  protected readonly reset = inject(GuestAccess).resetPassword();
  protected readonly code = signal('');
  protected readonly complete = computed(() => SecondFactorCode.isComplete(this.code()));
  private readonly values = signal<NewPasswordValues>({ new_password: '', confirm_password: '' });

  protected readonly resetForm = form(this.values, path => {
    validateStandardSchema(path.new_password, this.schemas.newPassword);
    this.passwordRules.sameAs(path.confirm_password, path.new_password);
  }, {
    submission: { action: async () => this.resetPassword() },
  });

  constructor() {
    if (!this.email) {
      void inject(Router).navigateByUrl('/forgot-password', { replaceUrl: true });
    }
  }

  private resetPassword(): void {
    if (this.complete()) {
      this.reset.mutate({ email: this.email, code: this.code(), new_password: this.values().new_password });
    }
  }
}
