import { Component, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideExternalLink, lucideGitPullRequest } from '@ng-icons/lucide';
import { BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import { Popover } from '@shared/ui/popover';
import { PopoverContent } from '@shared/ui/popover-content';
import { Consoles } from '../data/consoles';
import { RelativeTimePipe } from '../ui/relative-time-pipe';

@Component({
  selector: 'ds-published-pull-requests',
  imports: [NgIcon, BrnPopoverContent, BrnPopoverTrigger, TranslatePipe, Badge, Popover, PopoverContent, RelativeTimePipe],
  viewProviders: [provideIcons({ lucideExternalLink, lucideGitPullRequest })],
  template: `
    @if (pullRequests.data()?.length) {
      <ds-popover align="end">
        <button
          brnPopoverTrigger
          type="button"
          class="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
        >
          <ng-icon name="lucideGitPullRequest" size="0.875rem" class="text-brand-teal" />
          {{ 'environments:console.pullRequests.button' | translate }}
          <ds-badge variant="muted">{{ pullRequests.data()?.length }}</ds-badge>
        </button>
        <ds-popover-content *brnPopoverContent class="w-96 p-0">
          <p class="border-b border-border px-3 py-2 text-xs font-medium text-muted-foreground">
            {{ 'environments:console.pullRequests.title' | translate }}
          </p>
          <ul class="max-h-96 overflow-y-auto">
            @for (pull of pullRequests.data(); track pull.url) {
              <li>
                <a
                  [href]="pull.url"
                  target="_blank"
                  rel="noreferrer"
                  class="flex w-full items-start gap-3 border-b border-border/60 px-3 py-2.5 last:border-0 hover:bg-muted"
                >
                  <ng-icon name="lucideGitPullRequest" size="1rem" class="mt-0.5 shrink-0 text-brand-teal" />
                  <span class="min-w-0 flex-1">
                    <span class="flex items-center gap-1.5">
                      <span class="truncate font-mono text-sm text-foreground">
                        {{ pull.number ? pull.repository + '#' + pull.number : pull.repository }}
                      </span>
                      <ds-badge [variant]="pull.updated ? 'muted' : 'success'">
                        {{ (pull.updated ? 'environments:console.pullRequests.updated' : 'environments:console.pullRequests.opened') | translate }}
                      </ds-badge>
                    </span>
                    <span class="block truncate text-xs text-muted-foreground">{{ pull.published_by }} · {{ pull.published_at | relativeTime }}</span>
                  </span>
                  <ng-icon name="lucideExternalLink" size="0.875rem" class="mt-0.5 shrink-0 text-muted-foreground" />
                </a>
              </li>
            }
          </ul>
        </ds-popover-content>
      </ds-popover>
    }
  `,
  host: { class: 'contents' },
})
export class PublishedPullRequests {
  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();

  protected readonly pullRequests = inject(Consoles).pullRequests(this.projectId, this.environmentId);
}
