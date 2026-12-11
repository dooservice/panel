import { Component, computed, inject, input } from '@angular/core';
import { FailureTexts } from '@core/http/failure-texts';
import { FailureNote } from '@shared/ui/failure-note';
import { JobTexts } from '../domain/job-texts';
import type { OpenJob } from '../domain/job.model';
import { JobStateIcon } from './job-state-icon';

@Component({
  selector: 'ds-job-progress',
  imports: [FailureNote, JobStateIcon],
  template: `
    <p class="flex items-center gap-2 text-sm text-foreground">
      <ds-job-state-icon [job]="job()" [centered]="true" />
      {{ state() }}
    </p>
    <div class="space-y-1.5">
      <div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div class="h-full rounded-full transition-all duration-500" [class]="barColor()" [style.width.%]="percent()"></div>
      </div>
      <p class="text-right text-xs text-muted-foreground">{{ percent() }}%</p>
    </div>
    @if (failure(); as failure) {
      <ds-failure-note
        [failure]="failure"
        class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300"
      />
    }
  `,
  host: { class: 'block space-y-4' },
})
export class JobProgress {
  private readonly texts = inject(JobTexts);
  private readonly failures = inject(FailureTexts);

  readonly job = input.required<OpenJob>();

  protected readonly state = computed(() => this.texts.state(this.job()));
  protected readonly percent = computed(() => (this.job().status === 'completed' ? 100 : this.job().pct));
  protected readonly barColor = computed(() => {
    const status = this.job().status;
    if (status === 'failed') {
      return 'bg-red-500';
    }
    return status === 'completed' ? 'bg-brand-teal' : 'bg-brand-orange';
  });
  protected readonly failure = computed(() => {
    const job = this.job();
    return job.status === 'failed' && job.error ? this.failures.ofJob(job) : null;
  });
}
