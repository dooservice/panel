import { Component, booleanAttribute, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrnInputOtp, BrnInputOtpInput, BrnInputOtpSlot } from '@spartan-ng/brain/input-otp';

/** Typing or pasting fills the boxes in order. */
@Component({
  selector: 'ds-otp-input',
  imports: [FormsModule, BrnInputOtp, BrnInputOtpInput, BrnInputOtpSlot],
  template: `
    <brn-input-otp
      slotPattern="[0-9]"
      [length]="length()"
      [disabled]="disabled()"
      class="flex gap-2 justify-center"
      [class.opacity-50]="disabled()"
      [ngModel]="code()"
      (ngModelChange)="code.set($event)"
    >
      <input brnInputOtpInput />
      @for (slot of slots(); track slot) {
        <brn-input-otp-slot
          [index]="slot"
          class="flex w-11 h-12 items-center justify-center text-xl font-mono border border-neutral-300 rounded-sm bg-card text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100 dark:border-neutral-600 data-[active=true]:ring-2 data-[active=true]:ring-neutral-400"
        >
          <span class="h-6 w-px animate-pulse bg-current"></span>
        </brn-input-otp-slot>
      }
    </brn-input-otp>
  `,
})
export class OtpInput {
  readonly length = input(6);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly code = model('');

  protected readonly slots = computed(() => Array.from({ length: this.length() }, (_, index) => index));
}
