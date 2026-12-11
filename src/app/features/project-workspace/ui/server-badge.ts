import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideServer } from '@ng-icons/lucide';

@Component({
  selector: 'ds-server-badge',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideServer })],
  template: `
    <span
      [title]="server()"
      class="inline-flex h-6 min-w-0 max-w-full items-center gap-1 rounded-md border border-border bg-muted px-1.5 text-xs text-foreground dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
    >
      <ng-icon name="lucideServer" size="0.875rem" class="flex-none text-muted-foreground" /><span class="truncate">{{ server() }}</span>
    </span>
  `,
})
export class ServerBadge {
  readonly server = input.required<string>();
}
