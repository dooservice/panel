import { Component, input } from '@angular/core';

@Component({
  selector: 'ds-server-section',
  template: `
    <div class="card-content grid gap-4 p-5">
      @if (title()) {
        <div class="flex min-h-6 flex-wrap items-center justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ title() }}</h2>
        </div>
      }
      <ng-content />
    </div>
  `,
  host: { class: 'card block h-full' },
})
export class ServerSection {
  readonly title = input('');
}
