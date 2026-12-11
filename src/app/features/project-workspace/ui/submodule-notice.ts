import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'ds-submodule-notice',
  imports: [NgIcon],
  template: `
    <div class="rounded-md border border-yellow-600/30 bg-yellow-50 p-3 text-xs dark:bg-yellow-900/20">
      <p class="flex items-center gap-2 font-medium text-foreground">
        <ng-icon [name]="icon()" size="1rem" class="text-yellow-700 dark:text-yellow-400" />
        {{ title() }}
      </p>
      <div class="mt-1 text-foreground"><ng-content /></div>
    </div>
  `,
  host: { class: 'block' },
})
export class SubmoduleNotice {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
}
