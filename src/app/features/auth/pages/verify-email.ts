import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { OtpInput } from '@shared/ui/otp-input';
import { RichText } from '@shared/ui/rich-text';
import { Arrival } from '../data/arrival';
import { GuestAccess } from '../data/guest-access';
import { RESEND_COOLDOWN_SECONDS } from '../domain/constants';
import { SecondFactorCode } from '../domain/second-factor-code';
import { AuthLayout } from '../ui/auth-layout';

@Component({
  selector: 'ds-verify-email',
  imports: [RouterLink, TranslatePipe, Button, OtpInput, RichText, AuthLayout],
  template: `
    <ds-auth-layout [title]="'auth:verifyEmail.title' | translate">
      <p class="text-sm text-neutral-500 text-center mb-6" dsRichText="auth:verifyEmail.description" [values]="emailValues"></p>
      <form class="space-y-6" (submit)="submit($event)">
        <ds-otp-input [disabled]="verify.isPending()" [(code)]="code" />
        <button dsButton type="submit" class="w-full" [loading]="verify.isPending()" [disabled]="!complete()">
          {{ 'auth:verifyEmail.submit' | translate }}
        </button>
      </form>
      <div class="mt-6 flex flex-col items-center gap-3">
        <p class="text-sm text-neutral-500">
          {{ 'auth:verifyEmail.noCode' | translate }}
          <button
            type="button"
            (click)="resendCode()"
            [disabled]="cooldown() > 0 || resend.isPending()"
            class="font-medium text-brand-teal hover:text-brand-teal-dark disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors"
          >{{ resendLabel() }}</button>
        </p>
        <a class="text-sm text-neutral-400 hover:text-neutral-600 transition-colors" routerLink="/sign-in">
          {{ 'auth:verifyEmail.backToSignIn' | translate }}
        </a>
      </div>
    </ds-auth-layout>
  `,
})
export class VerifyEmail {
  private readonly translations = inject(Translations);
  private readonly guestAccess = inject(GuestAccess);

  private readonly email = inject(Arrival).email();
  protected readonly emailValues = { email: this.email };
  protected readonly verify = this.guestAccess.verifyEmail();
  protected readonly resend = this.guestAccess.resendVerification();
  protected readonly code = signal('');
  protected readonly cooldown = signal(0);
  protected readonly complete = computed(() => SecondFactorCode.isComplete(this.code()));
  protected readonly resendLabel = computed(() => {
    if (this.resend.isPending()) {
      return this.translations.translate('auth:verifyEmail.resending');
    }
    return this.cooldown() > 0
      ? this.translations.translate('auth:verifyEmail.resendIn', { seconds: this.cooldown() })
      : this.translations.translate('auth:verifyEmail.resend');
  });

  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    if (!this.email) {
      void inject(Router).navigateByUrl('/sign-in', { replaceUrl: true });
    }
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.complete()) {
      this.verify.mutate({ email: this.email, code: this.code() });
    }
  }

  protected resendCode(): void {
    this.resend.mutate({ email: this.email }, { onSuccess: () => this.startCooldown() });
  }

  private startCooldown(): void {
    this.cooldown.set(RESEND_COOLDOWN_SECONDS);
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.cooldown.update(seconds => seconds - 1);
      if (this.cooldown() === 0) {
        clearInterval(this.timer);
      }
    }, 1000);
  }
}
