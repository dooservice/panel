import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

/** The icon is one the page provides. */
@Component({
  selector: 'ds-icon-input',
  imports: [NgIcon],
  template: `
    <span class="absolute left-3 text-muted-foreground pointer-events-none flex items-center">
      <ng-icon [name]="icon()" size="1rem" />
    </span>
    <ng-content />
  `,
  host: { class: 'relative flex items-center w-full' },
})
export class IconInput {
  readonly icon = input.required<string>();
}
