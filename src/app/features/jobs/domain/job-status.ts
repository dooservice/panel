import type { OpenJob } from './job.model';

export class JobStatus {
  static isRunning(job: OpenJob): boolean {
    return job.status === 'queued' || job.status === 'running';
  }
}
