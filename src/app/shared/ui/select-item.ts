import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerCheck } from '@ng-icons/tabler-icons';
import { BrnSelectItem } from '@spartan-ng/brain/select';

@Component({
  selector: 'ds-select-item',
  imports: [NgIcon],
  hostDirectives: [{ directive: BrnSelectItem, inputs: ['value', 'disabled'] }],
  viewProviders: [provideIcons({ tablerCheck })],
  template: `
    <span class="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
      @if (item.active()) {
        <ng-icon name="tablerCheck" size="1rem" />
      }
    </span>
    <ng-content />
  `,
  host: {
    class: 'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-3 pr-8 text-sm outline-none '
      + 'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
  },
})
export class SelectItem {
  protected readonly item = inject(BrnSelectItem);
}
