import { Component, computed, inject, output, signal } from '@angular/core';
import { QRCodeComponent } from 'angularx-qrcode';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { CopyButton } from '@shared/ui/copy-button';
import { OtpInput } from '@shared/ui/otp-input';
import { Spinner } from '@shared/ui/spinner';
import { Security } from '../data/security';
import { SecondFactorCode } from '../domain/second-factor-code';

@Component({
  selector: 'ds-authenticator-setup',
  imports: [QRCodeComponent, TranslatePipe, Button, CopyButton, OtpInput, Spinner],
  template: `
    @if (enrollment.isError()) {
      <p class="text-sm text-red-600">{{ enrollment.error()?.message }}</p>
    } @else if (enrollment.data(); as data) {
      <form class="space-y-5" (submit)="submit($event)">
        <p class="text-sm text-muted-foreground text-center">{{ 'auth:enroll.scan' | translate }}</p>
        <div class="flex justify-center">
          <qrcode
            [qrdata]="data.provisioning_uri"
            [width]="192"
            [margin]="1"
            elementType="img"
            [alt]="'auth:enroll.qrAlt' | translate"
            cssClass="rounded-md border border-border bg-white p-1 [&>img]:block"
          />
        </div>
        <div class="text-center">
          @if (manual()) {
            <div class="flex items-center justify-center gap-2">
              <code class="rounded bg-muted px-2 py-1 font-mono text-xs tracking-wide">{{ groupedSecret() }}</code>
              <ds-copy-button [text]="data.secret" />
            </div>
          } @else {
            <button type="button" (click)="manual.set(true)" class="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors">
              {{ 'auth:enroll.cantScan' | translate }}
            </button>
          }
        </div>
        <div class="space-y-2">
          <p class="text-sm font-medium text-center">{{ 'auth:enroll.typeCode' | translate }}</p>
          <ds-otp-input [disabled]="confirm.isPending()" [(code)]="code" />
          @if (confirm.isError()) {
            <p class="text-sm text-red-600 text-center">{{ confirm.error()?.message }}</p>
          }
        </div>
        <button dsButton type="submit" class="w-full" [loading]="confirm.isPending()" [disabled]="!complete()">
          {{ 'auth:enroll.confirm' | translate }}
        </button>
      </form>
    } @else {
      <div class="flex justify-center py-12">
        <svg dsSpinner class="h-6 w-6 text-muted-foreground" />
      </div>
    }
  `,
  host: { class: 'block' },
})
export class AuthenticatorSetup {
  private readonly security = inject(Security);

  readonly confirmed = output<string[]>();

  protected readonly enrollment = this.security.enrollment();
  protected readonly confirm = this.security.confirmEnrollment();
  protected readonly manual = signal(false);
  protected readonly code = signal('');

  protected readonly complete = computed(() => SecondFactorCode.isComplete(this.code()));
  protected readonly groupedSecret = computed(() => SecondFactorCode.grouped(this.enrollment.data()?.secret ?? ''));

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.complete()) {
      return;
    }
    this.confirm.mutate(this.code(), {
      onSuccess: ({ recovery_codes }) => this.confirmed.emit(recovery_codes),
      onError: () => this.code.set(''),
    });
  }
}
