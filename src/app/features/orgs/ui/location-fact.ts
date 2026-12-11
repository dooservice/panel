import { Component, input } from '@angular/core';

@Component({
  selector: 'div[dsLocationFact]',
  template: `
    <dt class="text-muted-foreground">{{ label() }}</dt>
    <dd class="text-right tabular-nums"><ng-content /></dd>
  `,
  host: { class: 'flex justify-between gap-3' },
})
export class LocationFact {
  readonly label = input.required<string>();
}
