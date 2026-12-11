import { Component, computed, input, model, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideChevronsUpDown } from '@ng-icons/lucide';
import { BrnPopover, BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Command } from '@shared/ui/command';
import { CommandEmpty } from '@shared/ui/command-empty';
import { CommandGroup } from '@shared/ui/command-group';
import { CommandInput } from '@shared/ui/command-input';
import { CommandItem } from '@shared/ui/command-item';
import { CommandList } from '@shared/ui/command-list';
import { Popover } from '@shared/ui/popover';
import { PopoverContent } from '@shared/ui/popover-content';
import type { GitHubOwner } from '../domain/github.model';

@Component({
  selector: 'ds-owner-combobox',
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
        [disabled]="owners().length === 0"
        class="flex items-center justify-between gap-2 h-9 w-full rounded-md border border-border bg-card px-3 text-sm transition hover:border-zinc-300 dark:hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
      >
        @if (selected(); as owner) {
          <span class="flex items-center gap-2 min-w-0">
            @if (owner.avatar_url) {
              <img [src]="owner.avatar_url" alt="" class="h-5 w-5 rounded-full shrink-0" />
            }
            <span class="truncate text-foreground font-medium">{{ owner.login }}</span>
          </span>
        } @else {
          <span class="text-muted-foreground">{{ 'github:ownerCombobox.selectOwner' | translate }}</span>
        }
        <ng-icon name="lucideChevronsUpDown" size="0.875rem" class="text-muted-foreground shrink-0" />
      </button>
      <ds-popover-content *brnPopoverContent class="p-0" [style.width.px]="trigger.offsetWidth">
        <ds-command>
          <ds-command-input [placeholder]="'github:ownerCombobox.searchOwner' | translate" />
          <div dsCommandList>
            <ds-command-empty>{{ 'github:ownerCombobox.noOwners' | translate }}</ds-command-empty>
            <div dsCommandGroup>
              @for (owner of owners(); track owner.login) {
                <button dsCommandItem [value]="owner.login" (selected)="choose(owner.login)">
                  @if (owner.avatar_url) {
                    <img [src]="owner.avatar_url" alt="" class="h-5 w-5 rounded-full shrink-0" />
                  }
                  <span class="flex-1 truncate text-left">{{ owner.login }}</span>
                  <span class="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                    {{ (owner.type === 'org' ? 'github:ownerCombobox.org' : 'github:ownerCombobox.you') | translate }}
                  </span>
                  @if (owner.login === value()) {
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
export class OwnerCombobox {
  private readonly popover = viewChild.required(BrnPopover);

  readonly owners = input.required<GitHubOwner[]>();
  readonly value = model.required<string>();

  protected readonly selected = computed(() => this.owners().find(owner => owner.login === this.value()) ?? null);

  protected choose(login: string): void {
    this.value.set(login);
    this.popover().close();
  }
}
