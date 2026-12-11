import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TabContent } from './tab-content';

/** A tab: a link when it has `to`, otherwise a button that emits `tabSelect`. */
export interface TabItem {
  id: string;
  label: string;
  /** An icon the page provides. */
  icon: string;
  active: boolean;
  to?: string;
  count?: number;
  bad?: boolean;
  badge?: string;
  tour?: string;
}

/** `pb-px` and `-mb-px` stop the scrolling row from clipping the active tab's underline. */
@Component({
  selector: 'nav[dsTabNav]',
  imports: [RouterLink, TabContent],
  template: `
    <ul class="no-scrollbar -mb-px flex items-center overflow-x-auto pb-px text-sm">
      @for (item of items(); track item.id) {
        <li>
          @if (item.to) {
            <a
              role="tab"
              [routerLink]="item.to"
              [attr.aria-selected]="item.active"
              [attr.data-tour]="item.tour"
              class="inline-flex cursor-pointer items-center gap-1.5 px-4 py-2.5 font-medium whitespace-nowrap border-b-2 -mb-px transition-colors"
              [class]="item.active ? activeClasses : idleClasses"
            >
              <ds-tab-content [item]="item" />
            </a>
          } @else {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="item.active"
              [attr.data-tour]="item.tour"
              class="inline-flex cursor-pointer items-center gap-1.5 px-4 py-2.5 font-medium whitespace-nowrap border-b-2 -mb-px transition-colors"
              [class]="item.active ? activeClasses : idleClasses"
              (click)="tabSelect.emit(item)"
            >
              <ds-tab-content [item]="item" />
            </button>
          }
        </li>
      }
    </ul>
  `,
  host: { role: 'tablist', class: 'min-w-0 border-b border-border dark:border-zinc-700' },
})
export class TabNav {
  readonly items = input.required<TabItem[]>();
  readonly tabSelect = output<TabItem>();

  protected readonly activeClasses = 'border-brand-teal text-brand-teal';
  protected readonly idleClasses =
    'border-transparent text-muted-foreground dark:text-zinc-400 hover:text-foreground dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-600';
}
