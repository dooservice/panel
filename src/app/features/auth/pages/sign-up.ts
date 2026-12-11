import { Component, inject, input, linkedSignal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { GuestAccess } from '../data/guest-access';
import type { SignUpValues } from '../domain/auth.model';
import { PasswordRules } from '../domain/password-rules';
import { AuthLayout } from '../ui/auth-layout';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { OAuthButtons } from '../ui/oauth-buttons';
import { TermsAcceptance } from '../ui/terms-acceptance';

/** An `email` in the address fills its field. */
@Component({
  selector: 'ds-sign-up',
  imports: [
    FormField, FormRoot, RouterLink, TranslatePipe, Button, Input, InputField, AuthLayout, FieldErrorPipe, OAuthButtons,
    TermsAcceptance,
  ],
  template: `
    <ds-auth-layout wide [title]="'auth:createAccount' | translate">
      <ds-oauth-buttons />
      <form class="space-y-4" [formRoot]="signUpForm">
        <div class="grid grid-cols-2 gap-4">
          <ds-input-field for="full_name" [label]="'auth:fullName' | translate" [error]="signUpForm.full_name | fieldError">
            <input dsInput id="full_name" type="text" placeholder="Jane Doe" autocomplete="name" [formField]="signUpForm.full_name" />
          </ds-input-field>
          <ds-input-field for="email" [label]="'auth:email' | translate" [error]="signUpForm.email | fieldError">
            <input dsInput id="email" type="email" placeholder="you@example.com" autocomplete="email" [formField]="signUpForm.email" />
          </ds-input-field>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <ds-input-field for="password" [label]="'auth:password' | translate" [helper]="'auth:passwordHelper' | translate" [error]="signUpForm.password | fieldError">
            <input dsInput id="password" type="password" placeholder="••••••••" autocomplete="new-password" [formField]="signUpForm.password" />
          </ds-input-field>
          <ds-input-field for="confirm_password" [label]="'auth:confirmPassword' | translate" [error]="signUpForm.confirm_password | fieldError">
            <input dsInput id="confirm_password" type="password" placeholder="••••••••" autocomplete="new-password" [formField]="signUpForm.confirm_password" />
          </ds-input-field>
        </div>
        <button dsButton type="submit" class="w-full" [loading]="register.isPending()">{{ 'auth:createAccount' | translate }}</button>
        <ds-terms-acceptance />
      </form>
      <span action>
        {{ 'auth:alreadyHaveAccount' | translate }}
        <a class="leading-6 text-brand-teal hover:text-brand-teal-dark transition-all font-medium" routerLink="/sign-in">
          {{ 'auth:signIn' | translate }}
        </a>
      </span>
    </ds-auth-layout>
  `,
})
export class SignUp {
  private readonly schemas = inject(FieldSchemas);
  private readonly passwordRules = inject(PasswordRules);
  private readonly serverErrors = inject(ServerFieldErrors);

  readonly email = input<string>();

  protected readonly register = inject(GuestAccess).register();
  private readonly values = linkedSignal<SignUpValues>(() => ({
    full_name: '', email: this.email() ?? '', password: '', confirm_password: '',
  }));

  protected readonly signUpForm = form(this.values, path => {
    validateStandardSchema(path.full_name, this.schemas.displayName);
    validateStandardSchema(path.email, this.schemas.email);
    validateStandardSchema(path.password, this.schemas.newPassword);
    this.passwordRules.sameAs(path.confirm_password, path.password);
  }, {
    submission: { action: () => this.createAccount() },
  });

  private async createAccount(): Promise<TreeValidationResult> {
    const { full_name, email, password } = this.values();
    try {
      await this.register.mutateAsync({ display_name: full_name.trim(), email: email.trim(), password });
      return undefined;
    } catch (error) {
      return this.serverErrors.of(error, this.signUpForm, { display_name: 'full_name' });
    }
  }
}
