import { Component, computed, input, model, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideChevronsUpDown } from '@ng-icons/lucide';
import { BrnPopover, BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { Command } from './command';
import { CommandGroup } from './command-group';
import { CommandInput } from './command-input';
import { CommandItem } from './command-item';
import { CommandList } from './command-list';
import { Popover } from './popover';
import { PopoverContent } from './popover-content';

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

/**
 * Narrows a list to one option, or to all of them when `value` is empty. The "all" entry stays
 * visible whatever the search, as cmdk's `forceMount` kept it.
 */
@Component({
  selector: 'ds-filter-combobox',
  imports: [
    NgIcon, BrnPopoverContent, BrnPopoverTrigger, Command, CommandGroup, CommandInput, CommandItem, CommandList, Popover,
    PopoverContent,
  ],
  viewProviders: [provideIcons({ lucideCheck, lucideChevronsUpDown })],
  templateUrl: './filter-combobox.html',
})
export class FilterCombobox {
  private readonly popover = viewChild.required(BrnPopover);

  readonly value = model.required<string>();
  readonly options = input.required<FilterOption[]>();
  readonly allLabel = input.required<string>();
  readonly searchLabel = input.required<string>();
  readonly emptyLabel = input.required<string>();

  protected readonly chosen = computed(() => this.options().find(option => option.value === this.value()));
  protected readonly keepAll = (text: string, search: string): boolean =>
    text === this.allLabel() || this.matches(text, search);

  protected searchText(option: FilterOption): string {
    return `${option.label} ${option.value}`;
  }

  protected nothingMatches(search: string): boolean {
    return !this.options().some(option => this.matches(this.searchText(option), search));
  }

  protected choose(value: string): void {
    this.value.set(value);
    this.popover().close();
  }

  private matches(text: string, search: string): boolean {
    return text.toLowerCase().includes(search.toLowerCase());
  }
}
