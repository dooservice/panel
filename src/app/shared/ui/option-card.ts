import { Component, booleanAttribute, input } from '@angular/core';

/**
 * One choice among a few, drawn as a card. The caller lays out what it projects and marks the
 * chosen one's title with `group-aria-checked:`.
 */
@Component({
  selector: 'button[dsOptionCard]',
  template: '<ng-content />',
  host: {
    type: 'button',
    role: 'radio',
    class: 'group flex rounded-md border border-border bg-card px-3 py-2.5 text-left transition-all hover:border-zinc-300 '
      + 'aria-checked:border-brand-teal aria-checked:bg-brand-teal-light aria-checked:ring-1 aria-checked:ring-brand-teal/20 '
      + 'disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground/60 disabled:hover:border-border',
    '[attr.aria-checked]': 'selected()',
  },
})
export class OptionCard {
  readonly selected = input(false, { transform: booleanAttribute });
}
