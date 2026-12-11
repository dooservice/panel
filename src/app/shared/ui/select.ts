import { Component } from '@angular/core';
import { BrnPopover, provideBrnPopoverConfig } from '@spartan-ng/brain/popover';
import { BrnSelect } from '@spartan-ng/brain/select';
import { OVERLAY_GAP } from './ui.constants';

/**
 * A choice among `ds-select-item`s, bound with `[(value)]`. Holds a `button[dsSelectTrigger]`
 * showing a `<span brnSelectValue>`, and a `<ds-select-content *brnPopoverContent>` with the
 * items; `itemToString` turns the chosen value into the text the trigger shows.
 */
@Component({
  selector: 'ds-select',
  hostDirectives: [
    { directive: BrnSelect, inputs: ['value', 'disabled', 'itemToString'], outputs: ['valueChange'] },
    BrnPopover,
  ],
  providers: [provideBrnPopoverConfig({ align: 'start', sideOffset: OVERLAY_GAP })],
  template: '<ng-content />',
  host: { class: 'contents' },
})
export class Select {}
