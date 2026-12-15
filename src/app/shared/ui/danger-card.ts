import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { Button } from './button';

/** What deleting something does, and the button that asks for it: the page confirms in a dialog. */
@Component({
  selector: 'ds-danger-card',
  imports: [NgIcon, Button],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <div class="card border-red-600/20">
      <div class="card-header border-red-600/20">
        <h3 class="card-title flex items-center gap-2 text-red-700 dark:text-red-400">
          <ng-icon name="lucideTriangleAlert" size="1.25rem" />
          {{ title() }}
        </h3>
      </div>
      <div class="card-content">
        <p class="text-sm text-neutral-600 dark:text-neutral-400">{{ description() }}</p>
      </div>
      <div class="card-footer bg-red-50/50 dark:bg-red-950/30">
        <button dsButton variant="destructive" type="button" (click)="asked.emit()">{{ action() }}</button>
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class DangerCard {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly action = input.required<string>();
  readonly asked = output();
}
