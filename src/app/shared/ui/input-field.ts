import { Component, input } from '@angular/core';

/** `for` is the input's id. */
@Component({
  selector: 'ds-input-field',
  template: `
    @if (label()) {
      <div class="flex items-center space-x-2">
        <label [for]="for()" class="block text-sm font-medium leading-6 text-foreground dark:text-zinc-100">
          <span class="mr-2">{{ label() }}</span>
        </label>
      </div>
    }
    <div class="flex w-full" [class.pt-1]="label()">
      <ng-content />
    </div>
    @if (helper()) {
      <p class="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{{ helper() }}</p>
    }
    @if (error()) {
      <p class="text-sm text-red-600 mt-1">{{ error() }}</p>
    }
  `,
  host: { class: 'block' },
})
export class InputField {
  readonly for = input<string>();
  readonly label = input<string>();
  readonly helper = input<string>();
  readonly error = input<string>();
}
