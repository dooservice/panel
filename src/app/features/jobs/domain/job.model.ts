import type { Api } from '@core/http/api-schemas';
import type { FailureText } from '@core/http/failure.model';

export type OpenJob = Required<Api<'JobResponse'>>;

export type HistoryJob = Required<Api<'JobHistoryResponse'>>;

export type HistoryPage = Omit<Api<'JobHistoryPage'>, 'items'> & { items: HistoryJob[] };

/** An empty value means any. */
export interface HistoryFilter {
  agentId: string;
  status: string;
  kind: string;
}

export interface HistoryServer {
  id: string;
  name: string;
}

/** The credential to follow one job live, and the NATS address when it is not the default. */
export interface JobWatch {
  creds: string | null;
  url?: string;
}

/** A job to follow and the credential that can: what `JobWatch` becomes once it has one. */
export interface JobConnection {
  jobId: string;
  creds: string;
  url?: string;
}

export type NatsJobStatus = 'idle' | Exclude<Api<'JobState'>, 'queued'>;

export interface NatsJobState {
  status: NatsJobStatus;
  stage: string;
  stages: string[];
  pct: number;
  error: FailureText | undefined;
  result: Record<string, unknown> | undefined;
}
