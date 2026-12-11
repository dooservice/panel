import { NgComponentOutlet } from '@angular/common';
import { Component, input, resource } from '@angular/core';
import type { ComponentLoader } from '@app/extension.model';

@Component({
  selector: 'ds-lazy-outlet',
  imports: [NgComponentOutlet],
  template: `
    @if (component.value(); as component) {
      <ng-container *ngComponentOutlet="component; inputs: inputs()" />
    }
  `,
  host: { class: 'contents' },
})
export class LazyOutlet {
  readonly load = input.required<ComponentLoader>();
  readonly inputs = input<Record<string, unknown>>({});

  protected readonly component = resource({ params: () => this.load(), loader: ({ params }) => params() });
}
