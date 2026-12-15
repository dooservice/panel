import { Component, computed, inject, input, output } from '@angular/core';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from './button';
import { FailureNote } from './failure-note';

/** Shown in place of a list that could not be read, so a failure never reads as "nothing here". */
@Component({
  selector: 'ds-load-failure',
  imports: [TranslatePipe, Button, FailureNote],
  template: `
    <ds-failure-note class="text-sm text-red-600" [failure]="failure()" />
    <button dsButton variant="outline" type="button" (click)="retry.emit()">{{ 'common:retry' | translate }}</button>
  `,
  host: { class: 'flex flex-col items-center gap-3 py-8 text-center' },
})
export class LoadFailure {
  private readonly failures = inject(FailureTexts);

  readonly error = input.required<unknown>();
  /** Already translated; used when the error has no wording of its own. */
  readonly fallback = input<string>();
  readonly retry = output();

  protected readonly failure = computed(() => this.failures.ofError(this.error(), this.fallback()));
}
