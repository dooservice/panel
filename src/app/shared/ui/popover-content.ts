import { Component, inject } from '@angular/core';
import { BrnOverlayRef } from '@spartan-ng/brain/overlay';

@Component({
  selector: 'ds-popover-content',
  template: '<ng-content />',
  host: {
    class: 'block z-50 rounded-md border border-border dark:border-zinc-700 bg-card dark:bg-zinc-900 shadow-lg outline-none '
      + 'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 '
      + 'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
    '[attr.data-state]': 'overlayRef.state()',
  },
})
export class PopoverContent {
  protected readonly overlayRef = inject(BrnOverlayRef);
}
