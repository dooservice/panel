import { Component } from '@angular/core';
import { BrnCommandEmpty } from '@spartan-ng/brain/command';

@Component({
  selector: 'ds-command-empty',
  imports: [BrnCommandEmpty],
  template: `
    <p *brnCommandEmpty class="py-6 text-center text-sm text-muted-foreground dark:text-zinc-400">
      <ng-content />
    </p>
  `,
})
export class CommandEmpty {}
