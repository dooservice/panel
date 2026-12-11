import { Directive } from '@angular/core';
import { BrnCommandGroup } from '@spartan-ng/brain/command';

@Directive({
  selector: '[dsCommandGroup]',
  hostDirectives: [BrnCommandGroup],
  host: { class: 'overflow-hidden p-1 text-foreground dark:text-zinc-300 data-[hidden]:hidden' },
})
export class CommandGroup {}
