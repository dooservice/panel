import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { Button } from '@shared/ui/button';
import { Account } from '../data/account';
import { Arrival } from '../data/arrival';
import { Security } from '../data/security';
import { SecondFactorCode } from '../domain/second-factor-code';
import { AuthLayout } from '../ui/auth-layout';
import { RecoveryCodesPanel } from '../ui/recovery-codes-panel';
import { SecondFactorInput } from '../ui/second-factor-input';
import { AuthenticatorSetup } from './authenticator-setup';

/** An account with no app yet sets one up here. */
@Component({
  selector: 'ds-two-factor',
  imports: [TranslatePipe, Button, AuthLayout, RecoveryCodesPanel, SecondFactorInput, AuthenticatorSetup],
  template: `
    @if (codes(); as codes) {
      <ds-auth-layout wide [title]="'auth:recoveryCodes.title' | translate">
        <ds-recovery-codes-panel [codes]="codes" [email]="email()" (done)="finish()" />
      </ds-auth-layout>
    } @else if (step() === 'enroll') {
      <ds-auth-layout wide [title]="'auth:enroll.title' | translate">
        <p class="mb-5 text-sm text-center text-neutral-500">{{ 'auth:enroll.description' | translate }}</p>
        <ds-authenticator-setup (confirmed)="codes.set($event)" />
        <button action type="button" (click)="logout.mutate()" class="hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors">
          {{ 'auth:twoFactor.signOut' | translate }}
        </button>
      </ds-auth-layout>
    } @else if (step() === 'verify') {
      <ds-auth-layout [title]="'auth:twoFactor.title' | translate">
        <form class="space-y-5" (submit)="submit($event)">
          <p class="text-sm text-center text-neutral-500">{{ 'auth:twoFactor.description' | translate }}</p>
          <ds-second-factor-input [disabled]="verify.isPending()" [(code)]="code" />
          @if (verify.isError()) {
            <p class="text-sm text-red-600 text-center">{{ verify.error()?.message }}</p>
          }
          <button dsButton type="submit" class="w-full" [loading]="verify.isPending()" [disabled]="!sendable()">
            {{ 'auth:twoFactor.submit' | translate }}
          </button>
        </form>
        <button action type="button" (click)="logout.mutate()" class="hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors">
          {{ 'auth:twoFactor.signOut' | translate }}
        </button>
      </ds-auth-layout>
    }
  `,
})
export class TwoFactor {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly from = inject(Arrival).from();

  protected readonly logout = inject(Account).logout();
  protected readonly verify = inject(Security).verifySecondFactor();
  protected readonly codes = signal<string[] | null>(null);
  protected readonly code = signal('');
  protected readonly sendable = computed(() => SecondFactorCode.isSendable(this.code()));
  protected readonly email = computed(() => this.session.user()?.email ?? '');
  protected readonly step = computed(() => {
    const secondFactor = this.session.user()?.second_factor;
    if (secondFactor === 'enrollment_required') {
      return 'enroll';
    }
    return secondFactor === 'pending' ? 'verify' : null;
  });

  constructor() {
    effect(() => this.leaveWhenSettled());
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.sendable()) {
      return;
    }
    this.verify.mutate(this.code(), {
      onError: () => this.code.set(''),
    });
  }

  protected async finish(): Promise<void> {
    await this.session.query.refetch();
    await this.router.navigateByUrl(this.from, { replaceUrl: true });
  }

  /** Signed out goes to sign in; a finished second factor goes back where the person was headed. */
  private leaveWhenSettled(): void {
    if (this.session.isPending() || this.codes() !== null) {
      return;
    }
    const user = this.session.user();
    if (user === null) {
      void this.router.navigateByUrl('/sign-in', { replaceUrl: true });
    } else if (user.second_factor === 'done') {
      void this.router.navigateByUrl(this.from, { replaceUrl: true });
    }
  }
}
