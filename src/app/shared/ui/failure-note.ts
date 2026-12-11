import { Component, input } from '@angular/core';
import type { FailureText } from '@core/http/failure.model';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-failure-note',
  imports: [TranslatePipe],
  template: `
    <span class="block">{{ failure().message }}</span>
    @if (failure().detail; as detail) {
      <details class="text-xs opacity-80">
        <summary class="cursor-pointer select-none">{{ 'common:technicalDetail' | translate }}</summary>
        <span class="mt-1 block whitespace-pre-wrap break-words font-mono">{{ detail }}</span>
      </details>
    }
  `,
  host: { class: 'block space-y-1' },
})
export class FailureNote {
  readonly failure = input.required<FailureText>();
}
