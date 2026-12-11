import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import type { TabItem } from './tab-nav';

@Component({
  selector: 'ds-tab-content',
  imports: [NgIcon],
  template: `
    <ng-icon [name]="item().icon" size="0.875rem" class="shrink-0" />
    {{ item().label }}
    @if (item().count) {
      <span class="rounded-full px-1.5 text-[11px] leading-[17px] text-white" [class]="item().bad ? 'bg-red-600' : 'bg-brand-teal'">
        {{ item().count }}
      </span>
    }
    @if (item().badge) {
      <em class="rounded-full bg-brand-orange-light px-1.5 text-[10.5px] font-semibold uppercase not-italic tracking-wide text-brand-orange-dark">
        {{ item().badge }}
      </em>
    }
  `,
  host: { class: 'contents' },
})
export class TabContent {
  readonly item = input.required<TabItem>();
}
