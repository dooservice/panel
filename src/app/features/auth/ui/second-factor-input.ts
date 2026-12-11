import { Component, booleanAttribute, input, model, signal } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { OtpInput } from '@shared/ui/otp-input';

@Component({
  selector: 'ds-second-factor-input',
  imports: [TranslatePipe, Input, InputField, OtpInput],
  template: `
    <div class="space-y-3">
      @if (recovery()) {
        <ds-input-field for="recovery-code" [label]="'auth:twoFactor.recoveryLabel' | translate">
          <input
            dsInput
            id="recovery-code"
            placeholder="xxxxx-xxxxx-xxxxx-xxxxx"
            autocomplete="one-time-code"
            class="font-mono"
            [disabled]="disabled()"
            [value]="code()"
            (input)="typeRecovery($event)"
          />
        </ds-input-field>
      } @else {
        <ds-otp-input [disabled]="disabled()" [(code)]="code" />
      }
      <div class="text-center">
        <button type="button" (click)="toggle()" class="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors">
          {{ (recovery() ? 'auth:twoFactor.useApp' : 'auth:twoFactor.useRecovery') | translate }}
        </button>
      </div>
    </div>
  `,
})
export class SecondFactorInput {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly code = model('');

  protected readonly recovery = signal(false);

  protected toggle(): void {
    this.recovery.update(recovery => !recovery);
    this.code.set('');
  }

  protected typeRecovery(event: Event): void {
    this.code.set((event.target as HTMLInputElement).value.trim());
  }
}
