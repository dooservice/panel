import { Component, booleanAttribute, computed, input, model, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideChevronsUpDown } from '@ng-icons/lucide';
import { BrnPopover, BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Command } from './command';
import { CommandEmpty } from './command-empty';
import { CommandGroup } from './command-group';
import { CommandInput } from './command-input';
import { CommandItem } from './command-item';
import { CommandList } from './command-list';
import { Popover } from './popover';
import { PopoverContent } from './popover-content';

@Component({
  selector: 'ds-zone-combobox',
  imports: [
    NgIcon, BrnPopoverContent, BrnPopoverTrigger, TranslatePipe, Command, CommandEmpty, CommandGroup, CommandInput,
    CommandItem, CommandList, Popover, PopoverContent,
  ],
  viewProviders: [provideIcons({ lucideCheck, lucideChevronsUpDown })],
  template: `
    <ds-popover>
      <button
        #trigger
        type="button"
        brnPopoverTrigger
        [disabled]="disabled()"
        class="flex h-10 w-full max-w-md items-center justify-between gap-2 rounded-sm border border-neutral-300 bg-background px-3 text-sm transition hover:border-neutral-400 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-neutral-200 dark:border-neutral-600 dark:focus:ring-neutral-700"
      >
        <span class="truncate">{{ value() }}</span>
        <span class="flex items-center gap-2 text-xs text-muted-foreground">
          {{ valueOffset() }}
          <ng-icon name="lucideChevronsUpDown" size="0.875rem" class="shrink-0" />
        </span>
      </button>
      <ds-popover-content *brnPopoverContent class="p-0" [style.width.px]="trigger.offsetWidth">
        <ds-command>
          <ds-command-input [placeholder]="'common:zone.search' | translate" />
          <div dsCommandList class="max-h-72">
            <ds-command-empty>{{ 'common:zone.none' | translate }}</ds-command-empty>
            <div dsCommandGroup>
              @for (entry of zones; track entry.zone) {
                <button dsCommandItem [value]="entry.zone" (selected)="choose(entry.zone)">
                  <span class="flex-1 truncate">{{ entry.zone }}</span>
                  <span class="text-xs text-muted-foreground">{{ entry.offset }}</span>
                  @if (entry.zone === value()) {
                    <ng-icon name="lucideCheck" size="0.875rem" class="text-brand-orange" />
                  }
                </button>
              }
            </div>
          </div>
        </ds-command>
      </ds-popover-content>
    </ds-popover>
  `,
  host: { class: 'block' },
})
export class ZoneCombobox {
  private readonly popover = viewChild.required(BrnPopover);

  readonly value = model.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly zones = Intl.supportedValuesOf('timeZone').map(zone => ({ zone, offset: this.offsetOf(zone) }));
  protected readonly valueOffset = computed(() => this.offsetOf(this.value()));

  protected choose(zone: string): void {
    this.value.set(zone);
    this.popover().close();
  }

  /** Such as `GMT-5`; empty for a name that is not a time zone. */
  private offsetOf(zone: string): string {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
        .formatToParts(new Date())
        .find(part => part.type === 'timeZoneName')?.value ?? '';
    } catch {
      return '';
    }
  }
}
