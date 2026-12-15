import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

/** `icon` names an icon the page provides; an action, if any, is projected below the texts. */
@Component({
  selector: 'ds-empty-state',
  imports: [NgIcon],
  template: `
    <ng-icon [name]="icon()" size="1.75rem" strokeWidth="1.5" class="text-zinc-300 dark:text-zinc-600" />
    <p class="text-sm font-medium text-foreground dark:text-zinc-300">{{ title() }}</p>
    @if (hint()) {
      <p class="max-w-sm text-xs text-muted-foreground">{{ hint() }}</p>
    }
    <ng-content />
  `,
  host: {
    class: 'flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border px-6 py-14 text-center dark:border-zinc-700',
  },
})
export class EmptyState {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly hint = input('');
}
