import { Service, computed, effect, inject, signal, untracked } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { Translations } from '@core/i18n/translations';
import { JobStatus, Jobs, type OpenJob } from '@features/jobs';
import type { BackupDownload, BackupDownloadReply, PreparingDownload } from '../domain/backup.model';
import { Backups } from './backups';

/** A backup kept only off the server is prepared by a job first; its download starts once that job ends. */
@Service()
export class BackupDownloads {
  private readonly backups = inject(Backups);
  private readonly jobs = inject(Jobs);
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);

  /** Call it in an injection context. */
  track(projectId: () => string): BackupDownload {
    const downloadUrl = this.backups.downloadUrl(projectId);
    const waiting = signal<PreparingDownload | null>(null);
    const job = this.jobs.one(computed(() => waiting()?.jobId ?? ''));
    let handledJobId = '';

    effect(() => {
      const preparing = waiting();
      const prepared = job.data();
      if (!preparing || !prepared || JobStatus.isRunning(prepared) || handledJobId === preparing.jobId) {
        return;
      }
      handledJobId = preparing.jobId;
      untracked(() => this.finish(preparing, prepared, backupId => downloadUrl.mutate(backupId, {
        onSuccess: reply => reply.download_url && window.location.assign(reply.download_url),
      })));
    });

    return {
      busy: computed(() => {
        const prepared = job.data();
        return downloadUrl.isPending() || (waiting() !== null && (!prepared || JobStatus.isRunning(prepared)));
      }),
      start: backupId => downloadUrl.mutate(backupId, {
        onSuccess: reply => this.started(backupId, reply, preparing => waiting.set(preparing)),
      }),
    };
  }

  private started(backupId: string, reply: BackupDownloadReply, wait: (preparing: PreparingDownload) => void): void {
    if (reply.download_url) {
      window.open(reply.download_url, '_blank');
      return;
    }
    if (reply.preparing && reply.job_id) {
      wait({ backupId, jobId: reply.job_id });
      toast(this.translations.translate('backups:downloadPreparing'));
    }
  }

  private finish(preparing: PreparingDownload, job: OpenJob, download: (backupId: string) => void): void {
    if (job.status === 'failed') {
      toast.error(this.translations.translate('backups:downloadFailed'), { description: this.failures.ofJob(job).message });
      return;
    }
    download(preparing.backupId);
  }
}
