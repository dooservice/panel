import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Input } from './input';

@Component({
  selector: 'ds-type-to-confirm',
  imports: [Input, TranslatePipe],
  template: `
    <label class="mt-4 block space-y-1.5">
      <span class="text-sm text-muted-foreground">{{ 'common:typeToConfirm' | translate: { name: name() } }}</span>
      <input
        #typed
        dsInput
        autocomplete="off"
        spellcheck="false"
        [placeholder]="name()"
        (input)="confirmedChange.emit(typed.value.trim() === name())"
      />
    </label>
  `,
})
export class TypeToConfirm {
  readonly name = input.required<string>();
  readonly confirmedChange = output<boolean>();
}
