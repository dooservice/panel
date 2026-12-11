import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, validateStandardSchema } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FieldSchemas } from '@core/forms/field-schemas';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { GuestAccess } from '../data/guest-access';
import type { LoginPayload } from '../domain/auth.model';
import { AuthLayout } from '../ui/auth-layout';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { OAuthButtons } from '../ui/oauth-buttons';

@Component({
  selector: 'ds-sign-in',
  imports: [FormField, FormRoot, RouterLink, TranslatePipe, Button, Input, InputField, AuthLayout, FieldErrorPipe, OAuthButtons],
  template: `
    <ds-auth-layout [title]="'auth:welcomeBack' | translate">
      <ds-oauth-buttons />
      <form class="space-y-4" [formRoot]="signInForm">
        <ds-input-field for="email" [label]="'auth:email' | translate" [error]="signInForm.email | fieldError">
          <input dsInput id="email" type="email" placeholder="admin@empresa.com" autocomplete="email" [formField]="signInForm.email" />
        </ds-input-field>
        <div class="space-y-1">
          <ds-input-field for="password" [label]="'auth:password' | translate" [error]="signInForm.password | fieldError">
            <input dsInput id="password" type="password" placeholder="••••••••••" autocomplete="current-password" [formField]="signInForm.password" />
          </ds-input-field>
          <div class="text-right">
            <a class="text-xs text-neutral-400 hover:text-neutral-600 transition-colors" routerLink="/forgot-password">
              {{ 'auth:forgotPassword' | translate }}
            </a>
          </div>
        </div>
        <button dsButton type="submit" class="w-full" [loading]="login.isPending()">{{ 'auth:signIn' | translate }}</button>
      </form>
      <span action>
        {{ 'auth:notSignedUpYet' | translate }}
        <a class="leading-6 text-brand-teal hover:text-brand-teal-dark transition-all font-medium" routerLink="/sign-up">
          {{ 'auth:signUp' | translate }}
        </a>
      </span>
    </ds-auth-layout>
  `,
})
export class SignIn {
  private readonly schemas = inject(FieldSchemas);

  protected readonly login = inject(GuestAccess).login();
  private readonly values = signal<LoginPayload>({ email: '', password: '' });

  protected readonly signInForm = form(this.values, path => {
    validateStandardSchema(path.email, this.schemas.email);
    validateStandardSchema(path.password, this.schemas.givenPassword);
  }, {
    submission: {
      action: async () => this.login.mutate({ ...this.values(), email: this.values().email.trim() }),
    },
  });
}
