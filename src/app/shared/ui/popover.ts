import { Component } from '@angular/core';
import { BrnPopover, provideBrnPopoverConfig } from '@spartan-ng/brain/popover';
import { OVERLAY_GAP } from './ui.constants';

/**
 * Floating content opened by a `button[brnPopoverTrigger]` it holds; the content is a
 * `<ds-popover-content *brnPopoverContent>`. Opens below the trigger, aligned to its start
 * unless `align` says otherwise.
 */
@Component({
  selector: 'ds-popover',
  hostDirectives: [{ directive: BrnPopover, inputs: ['align'] }],
  providers: [provideBrnPopoverConfig({ align: 'start', sideOffset: OVERLAY_GAP })],
  template: '<ng-content />',
  host: { class: 'contents' },
})
export class Popover {}
