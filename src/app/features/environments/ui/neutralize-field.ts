import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-neutralize-field',
  imports: [TranslatePipe],
  template: `
    <label class="flex cursor-pointer select-none items-center gap-2 text-sm font-medium text-foreground">
      <input type="checkbox" class="accent-brand-teal" [checked]="value()" (change)="toggled($event)" />
      {{ 'environments:provisionDialog.neutralize' | translate }}
    </label>
    <p class="mt-1.5 pl-5 text-xs text-muted-foreground">{{ 'environments:provisionDialog.neutralizeDesc' | translate }}</p>
    @if (realData() && !value()) {
      <p class="mt-1.5 pl-5 text-xs font-medium text-red-600">{{ 'environments:provisionDialog.neutralizeOff' | translate }}</p>
    }
  `,
  host: { class: 'block rounded-md border border-border bg-muted p-3' },
})
export class NeutralizeField {
  readonly value = input.required<boolean>();
  readonly realData = input.required<boolean>();
  readonly valueChange = output<boolean>();

  protected toggled(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).checked);
  }
}
