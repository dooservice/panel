import { Directive } from '@angular/core';
import { BrnCommandList } from '@spartan-ng/brain/command';

@Directive({
  selector: '[dsCommandList]',
  hostDirectives: [BrnCommandList],
  host: { class: 'max-h-64 overflow-y-auto overflow-x-hidden p-1' },
})
export class CommandList {}
