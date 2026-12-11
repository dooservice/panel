import { Component, computed, inject, input, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Spinner } from '@shared/ui/spinner';
import { Jobs } from '../data/jobs';
import { JobTexts } from '../domain/job-texts';
import { JobProgress } from '../ui/job-progress';

/** Open while `jobId` is set. */
@Component({
  selector: 'ds-job-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle,
    Spinner, JobProgress,
  ],
  template: `
    <ds-dialog [open]="jobId() !== ''" (closed)="closed.emit()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-md">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ title() || ('common:jobs.title' | translate) }}</h2>
          @if (description(); as description) {
            <p dsDialogDescription>{{ description }}</p>
          }
        </div>
        <div dsDialogBody class="space-y-4 py-5">
          @if (job.data(); as job) {
            <ds-job-progress [job]="job" />
          } @else {
            <svg dsSpinner class="h-5 w-5" />
          }
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class JobDialog {
  private readonly texts = inject(JobTexts);
  private readonly dates = inject(DateFormats);

  readonly jobId = input.required<string>();
  readonly closed = output();

  protected readonly job = inject(Jobs).one(this.jobId);
  protected readonly title = computed(() => {
    const job = this.job.data();
    return job ? this.texts.kind(job.kind) : '';
  });
  protected readonly description = computed(() => {
    const job = this.job.data();
    return job ? `${job.agent_name} · ${this.dates.relative(job.created_at)}` : '';
  });
}
