import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { BrnCommandInput } from '@spartan-ng/brain/command';

@Component({
  selector: 'ds-command-input',
  imports: [NgIcon, BrnCommandInput],
  viewProviders: [provideIcons({ lucideSearch })],
  template: `
    <ng-icon name="lucideSearch" size="0.875rem" class="text-muted-foreground dark:text-zinc-500 shrink-0" />
    <input
      brnCommandInput
      [placeholder]="placeholder()"
      class="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
    />
  `,
  host: { class: 'flex items-center gap-2 border-b border-border dark:border-zinc-700 px-3' },
})
export class CommandInput {
  readonly placeholder = input('');
}
