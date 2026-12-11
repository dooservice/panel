import { Component, computed, inject, input, output } from '@angular/core';
import { FailureTexts } from '@core/http/failure-texts';
import { DateFormats } from '@core/i18n/date-formats';
import { Translations } from '@core/i18n/translations';
import { JobTexts } from '../domain/job-texts';
import type { HistoryJob } from '../domain/job.model';
import { JobStateIcon } from './job-state-icon';

@Component({
  selector: 'ds-job-history-row',
  imports: [JobStateIcon],
  template: `
    <button type="button" (click)="opened.emit()" class="flex w-full items-start gap-3 px-5 py-3.5 text-left hover:bg-muted">
      <ds-job-state-icon [job]="job()" />
      <span class="min-w-0 flex-1">
        <span class="block text-sm text-foreground">
          <span class="font-medium">{{ kind() }}</span>
          <span class="text-muted-foreground"> · {{ job().agent_name }}</span>
        </span>
        <span class="mt-0.5 block text-xs text-muted-foreground" [title]="createdAt()">{{ summary() }}</span>
        @if (failure(); as failure) {
          <span class="mt-1 block truncate text-xs text-red-600" [title]="job().error">{{ failure }}</span>
        }
      </span>
      <span class="mt-0.5 shrink-0 text-xs text-muted-foreground">{{ state() }}</span>
    </button>
  `,
  host: { class: 'block' },
})
export class JobHistoryRow {
  private readonly texts = inject(JobTexts);
  private readonly dates = inject(DateFormats);
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  readonly job = input.required<HistoryJob>();
  readonly opened = output();

  protected readonly kind = computed(() => this.texts.kind(this.job().kind));
  protected readonly state = computed(() => this.texts.state(this.job()));
  protected readonly createdAt = computed(() => new Date(this.job().created_at).toLocaleString());
  protected readonly summary = computed(() => {
    const job = this.job();
    const requester = job.requested_by
      ? this.translations.translate('common:jobs.history.by', { name: job.requested_by })
      : this.translations.translate('common:jobs.history.automatic');
    const took = this.texts.duration(job.created_at, job.completed_at);
    const parts = [requester, this.dates.relative(job.created_at)];
    if (took) {
      parts.push(this.translations.translate('common:jobs.history.took', { duration: took }));
    }
    return parts.join(' · ');
  });
  protected readonly failure = computed(() => {
    const job = this.job();
    return job.status === 'failed' && job.error ? this.failures.ofJob(job).message : null;
  });
}
