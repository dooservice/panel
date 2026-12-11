import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, validateStandardSchema } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { FieldSchemas } from '@core/forms/field-schemas';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { GuestAccess } from '../data/guest-access';
import type { ForgotPasswordPayload } from '../domain/auth.model';
import { AuthLayout } from '../ui/auth-layout';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';

@Component({
  selector: 'ds-forgot-password',
  imports: [FormField, FormRoot, RouterLink, TranslatePipe, Button, Input, InputField, AuthLayout, FieldErrorPipe],
  template: `
    <ds-auth-layout [title]="'auth:forgotPasswordPage.title' | translate">
      <p class="text-sm text-neutral-500 mb-5">{{ 'auth:forgotPasswordPage.description' | translate }}</p>
      <form class="space-y-4" [formRoot]="forgotForm">
        <ds-input-field for="email" [label]="'auth:email' | translate" [error]="forgotForm.email | fieldError">
          <input dsInput id="email" type="email" placeholder="you@example.com" autocomplete="email" [formField]="forgotForm.email" />
        </ds-input-field>
        <button dsButton type="submit" class="w-full" [loading]="forgot.isPending()">{{ 'auth:forgotPasswordPage.submit' | translate }}</button>
      </form>
      <span action>
        <a class="text-sm text-neutral-500 hover:text-neutral-700 transition-colors" routerLink="/sign-in">
          {{ 'auth:forgotPasswordPage.backToSignIn' | translate }}
        </a>
      </span>
    </ds-auth-layout>
  `,
})
export class ForgotPassword {
  private readonly schemas = inject(FieldSchemas);
  private readonly router = inject(Router);

  protected readonly forgot = inject(GuestAccess).forgotPassword();
  private readonly values = signal<ForgotPasswordPayload>({ email: '' });

  protected readonly forgotForm = form(this.values, path => {
    validateStandardSchema(path.email, this.schemas.email);
  }, {
    submission: { action: async () => this.sendCode(this.values().email.trim()) },
  });

  private sendCode(email: string): void {
    this.forgot.mutate({ email }, {
      onSuccess: () => this.router.navigateByUrl('/reset-password', { state: { email } }),
    });
  }
}
