import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideLoaderCircle, lucideTriangleAlert } from '@ng-icons/lucide';
import { JobStatus } from '../domain/job-status';
import type { OpenJob } from '../domain/job.model';

@Component({
  selector: 'ds-job-state-icon',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideLoaderCircle, lucideTriangleAlert })],
  template: '<ng-icon [name]="look().icon" size="1rem" class="shrink-0" [class]="look().tone" [class.mt-0.5]="!centered()" />',
  host: { class: 'contents' },
})
export class JobStateIcon {
  readonly job = input.required<OpenJob>();
  /** Sits centred on its line instead of nudged down to a first line of text. */
  readonly centered = input(false);

  protected readonly look = computed(() => {
    const job = this.job();
    if (JobStatus.isRunning(job)) {
      return { icon: 'lucideLoaderCircle', tone: 'animate-spin text-brand-teal' };
    }
    if (job.status === 'failed') {
      return { icon: 'lucideTriangleAlert', tone: 'text-red-600' };
    }
    return { icon: 'lucideCircleCheck', tone: 'text-emerald-600' };
  });
}
