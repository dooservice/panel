import { Service, inject } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import { JobStatus } from './job-status';
import type { OpenJob } from './job.model';

@Service()
export class JobTexts {
  private readonly translations = inject(Translations);

  /** The kind's name, or the raw kind when the texts do not name it. */
  kind(kind: string): string {
    const key = `common:jobs.kind.${kind.replaceAll('.', '_')}`;
    return this.translations.exists(key) ? this.translations.translate(key) : kind;
  }

  state(job: OpenJob): string {
    if (JobStatus.isRunning(job)) {
      return job.stage || this.translations.translate('common:jobs.waiting');
    }
    return this.translations.translate(`common:jobs.status.${job.status}`);
  }

  duration(startedAt: string, endedAt: string | null): string {
    if (!endedAt) {
      return '';
    }
    const seconds = Math.max(0, Math.round((Date.parse(endedAt) - Date.parse(startedAt)) / 1000));
    if (seconds < 60) {
      return `${seconds} s`;
    }
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) {
      return `${minutes} min`;
    }
    return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  }
}
