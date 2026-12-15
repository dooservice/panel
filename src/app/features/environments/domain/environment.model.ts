import type { Signal } from '@angular/core';
import type { Api } from '@core/http/api-schemas';
import type { FailureText } from '@core/http/failure.model';
import type { JobWatch, NatsJobStatus } from '@features/jobs';

export type RuntimeState = Api<'EnvironmentState'>;
/** What the status badge shows: the runtime state, or the start, stop or restart still under way. */
export type ShownState = RuntimeState | 'starting' | 'stopping' | 'restarting';
export type PowerAction = 'start' | 'stop' | 'restart';
export type EnvMode = Api<'EnvironmentMode'>;

export type Environment = Api<'EnvironmentResponse'>;
export type EnvironmentLoad = Api<'EnvironmentLoadResponse'>;
export type EnvironmentList = Api<'EnvironmentListResponse'>;
export type JobDispatched = Api<'JobDispatched'>;
export type LogTail = Api<'LogsResponse'>;

/** Only `request` is sent. */
export interface ProvisionEnvPayload {
  project_id: string;
  request: Partial<Api<'ProvisionEnvironmentRequest'>>;
}

export type CloneRequest = Partial<Api<'CloneEnvironmentRequest'>> & { envId: string };

export interface ServerFreshness {
  stale: boolean;
  refreshedAt: string | null;
  agentOnline: boolean;
}

export interface OdooImage {
  current: string;
  pinned: string;
  pending: boolean;
  rejected: boolean;
}

export type ConnectLink = Api<'ConnectLinkResponse'>;

export type EnvTabId = 'overview' | 'addons' | 'logs' | 'console' | 'backups' | 'deployments' | 'settings';

/** What a progress dialog follows: it picks the dialog's title and texts. */
export type ProgressMode = 'provision' | 'clone' | 'rebuild' | 'start' | 'stop' | 'delete';

export interface ProvisionState {
  status: NatsJobStatus;
  jobId: string | null;
  stage: string;
  stages: string[];
  pct: number;
  error: FailureText | undefined;
}

export interface ProvisionTracker {
  state: Signal<ProvisionState>;
  follow: (job: Pick<JobDispatched, 'job_id' | 'nats_creds' | 'nats_ws_url'>) => void;
  dismiss: () => void;
}

export interface TrackedJob {
  jobId: string | null;
  watch: JobWatch | null;
}
