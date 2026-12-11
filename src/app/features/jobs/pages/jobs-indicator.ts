import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideLoaderCircle } from '@ng-icons/lucide';
import { BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Popover } from '@shared/ui/popover';
import { PopoverContent } from '@shared/ui/popover-content';
import { Jobs } from '../data/jobs';
import { JobStatus } from '../domain/job-status';
import { JobTexts } from '../domain/job-texts';
import { JobStateIcon } from '../ui/job-state-icon';
import { JobDialog } from './job-dialog';

@Component({
  selector: 'ds-jobs-indicator',
  imports: [
    RouterLink, NgIcon, BrnPopoverContent, BrnPopoverTrigger, TranslatePipe, Popover, PopoverContent, JobStateIcon, JobDialog,
  ],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideLoaderCircle })],
  template: `
    @if (jobs().length) {
      <ds-popover align="end">
        <button
          type="button"
          brnPopoverTrigger
          class="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
        >
          @if (activeCount()) {
            <ng-icon name="lucideLoaderCircle" size="0.875rem" class="animate-spin text-brand-teal" />
            {{ 'common:jobs.running' | translate: { count: activeCount() } }}
          } @else {
            <ng-icon name="lucideCircleCheck" size="0.875rem" class="text-emerald-600" />
            {{ 'common:jobs.recent' | translate }}
          }
        </button>
        <ds-popover-content *brnPopoverContent class="w-96 p-0">
          <p class="border-b border-border px-3 py-2 text-xs font-medium text-muted-foreground">{{ 'common:jobs.title' | translate }}</p>
          <ul class="max-h-96 overflow-y-auto">
            @for (entry of entries(); track entry.job.id) {
              <li>
                <button
                  type="button"
                  (click)="following.set(entry.job.id)"
                  class="flex w-full items-start gap-3 border-b border-border/60 px-3 py-2.5 text-left last:border-0 hover:bg-muted"
                >
                  <ds-job-state-icon [job]="entry.job" />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm text-foreground">{{ entry.kind }}</span>
                    <span class="block truncate text-xs text-muted-foreground">{{ entry.job.agent_name }} · {{ entry.detail }}</span>
                  </span>
                  @if (entry.percent) {
                    <span class="shrink-0 text-xs tabular-nums text-muted-foreground">{{ entry.percent }}%</span>
                  }
                </button>
              </li>
            }
          </ul>
          <a routerLink="/jobs" class="block border-t border-border px-3 py-2 text-xs text-brand-teal hover:underline">
            {{ 'common:jobs.history.seeAll' | translate }}
          </a>
        </ds-popover-content>
      </ds-popover>
      <ds-job-dialog [jobId]="following()" (closed)="following.set('')" />
    }
  `,
})
export class JobsIndicator {
  private readonly open = inject(Jobs).open;
  private readonly texts = inject(JobTexts);
  private readonly dates = inject(DateFormats);

  protected readonly jobs = computed(() => this.open.data() ?? []);
  protected readonly following = signal('');
  protected readonly activeCount = computed(() => this.jobs().filter(job => JobStatus.isRunning(job)).length);
  protected readonly entries = computed(() => this.jobs().map(job => {
    const running = JobStatus.isRunning(job);
    return {
      job,
      kind: this.texts.kind(job.kind),
      detail: running ? this.texts.state(job) : this.dates.relative(job.completed_at ?? job.created_at),
      percent: running && job.pct > 0 ? job.pct : 0,
    };
  }));
}
