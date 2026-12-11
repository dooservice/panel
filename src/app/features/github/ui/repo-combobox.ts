import { Component, booleanAttribute, computed, input, model, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideChevronsUpDown, lucideFolderGit, lucideLock } from '@ng-icons/lucide';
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
import type { GitHubRepo } from '../domain/github.model';

@Component({
  selector: 'ds-repo-combobox',
  imports: [
    NgIcon, BrnPopoverContent, BrnPopoverTrigger, TranslatePipe, Command, CommandEmpty, CommandGroup, CommandInput,
    CommandItem, CommandList, Popover, PopoverContent,
  ],
  viewProviders: [provideIcons({ lucideCheck, lucideChevronsUpDown, lucideFolderGit, lucideLock })],
  template: `
    <ds-popover>
      <button
        #trigger
        type="button"
        brnPopoverTrigger
        class="flex items-center justify-between gap-2 h-9 w-full rounded-md border border-border bg-card px-3 text-sm transition hover:border-zinc-300 dark:hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent"
      >
        @if (selectedName()) {
          <span class="flex items-center gap-2 min-w-0">
            <ng-icon name="lucideFolderGit" size="0.875rem" class="text-muted-foreground shrink-0" />
            <span class="truncate text-foreground font-medium">{{ selectedName() }}</span>
          </span>
        } @else {
          <span class="text-muted-foreground">{{ (loading() ? 'github:repoCombobox.loading' : 'github:repoCombobox.selectRepo') | translate }}</span>
        }
        <ng-icon name="lucideChevronsUpDown" size="0.875rem" class="text-muted-foreground shrink-0" />
      </button>
      <ds-popover-content *brnPopoverContent class="p-0" [style.width.px]="trigger.offsetWidth">
        <ds-command>
          <ds-command-input [placeholder]="'github:repoCombobox.searchRepo' | translate" />
          <div dsCommandList>
            <ds-command-empty>{{ (loading() ? 'github:repoCombobox.loading' : 'github:repoCombobox.noRepos') | translate }}</ds-command-empty>
            <div dsCommandGroup>
              @for (repo of repos(); track repo.full_name) {
                <button dsCommandItem [value]="repo.full_name" (selected)="choose(repo.full_name)">
                  <ng-icon name="lucideFolderGit" size="0.875rem" class="text-muted-foreground shrink-0" />
                  <span class="flex-1 truncate text-left">{{ repo.name }}</span>
                  @if (repo.private) {
                    <ng-icon name="lucideLock" size="0.75rem" class="text-muted-foreground shrink-0" [attr.aria-label]="'github:repoCombobox.private' | translate" />
                  }
                  @if (repo.full_name === value()) {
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
export class RepoCombobox {
  private readonly popover = viewChild.required(BrnPopover);

  readonly repos = input.required<GitHubRepo[]>();
  readonly value = model.required<string>();
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly selectedName = computed(() => this.value().split('/').slice(1).join('/'));

  protected choose(fullName: string): void {
    this.value.set(fullName);
    this.popover().close();
  }
}
