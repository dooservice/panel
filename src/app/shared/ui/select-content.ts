import { Component } from '@angular/core';
import { BrnSelectContent, BrnSelectList } from '@spartan-ng/brain/select';

/** At least as wide as its trigger. */
@Component({
  selector: 'ds-select-content',
  imports: [BrnSelectList],
  hostDirectives: [BrnSelectContent],
  template: '<div brnSelectList class="p-1 w-full min-w-(--brn-select-width)"><ng-content /></div>',
  host: {
    class: 'relative block z-50 max-h-96 min-w-[8rem] overflow-y-auto rounded-sm border bg-popover text-popover-foreground shadow-md '
      + 'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 '
      + 'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
  },
})
export class SelectContent {}
