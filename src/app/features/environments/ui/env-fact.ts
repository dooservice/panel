import { Component, input } from '@angular/core';

@Component({
  selector: 'ds-env-fact',
  template: `
    <dt class="text-sm font-medium text-foreground">{{ label() }}</dt>
    <dd class="mt-0.5 truncate text-sm text-muted-foreground"><ng-content /></dd>
  `,
  host: { class: 'block min-w-0' },
})
export class EnvFact {
  readonly label = input.required<string>();
}
