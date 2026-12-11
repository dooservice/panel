import { Component, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUnplug } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Environments } from '../data/environments';
import { RelativeTimePipe } from '../ui/relative-time-pipe';

@Component({
  selector: 'ds-server-freshness',
  imports: [NgIcon, TranslatePipe, RelativeTimePipe],
  viewProviders: [provideIcons({ lucideUnplug })],
  template: `
    @if (freshness.data(); as fresh) {
      @if (fresh.stale) {
        <span
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-xs font-medium text-amber-700 dark:text-amber-400"
          [title]="'environments:freshness.hint' | translate"
        >
          <ng-icon name="lucideUnplug" size="0.75rem" />
          {{ (fresh.agentOnline ? 'environments:freshness.notAnswering' : 'environments:freshness.disconnected') | translate }}
        </span>
        @if (fresh.refreshedAt; as refreshedAt) {
          <span class="text-xs text-muted-foreground">{{ 'environments:freshness.updated' | translate: { when: refreshedAt | relativeTime } }}</span>
        }
      }
    }
  `,
  host: { class: 'contents' },
})
export class ServerFreshness {
  readonly projectId = input.required<string>();

  protected readonly freshness = inject(Environments).freshness(this.projectId);
}
