import { Service, computed, effect, inject, linkedSignal, type Signal, type WritableSignal } from '@angular/core';
import type { Msg, NatsConnection } from '@nats-io/nats-core';
import { AppConfig } from '@core/config/app-config';
import { FailureTexts } from '@core/http/failure-texts';
import type { Failure } from '@core/http/failure.model';
import type { JobConnection, JobWatch, NatsJobState } from '../domain/job.model';

/** A job's live progress over NATS, one connection per job since each credential is scoped to that job's results. */
@Service()
export class JobFollower {
  private readonly config = inject(AppConfig);
  private readonly failures = inject(FailureTexts);
  private readonly decoder = new TextDecoder();

  /** Starts over whenever the job or its credential changes; call it in an injection context. */
  follow(jobId: Signal<string | null>, watch: Signal<JobWatch | null>): Signal<NatsJobState> {
    const connection = computed<JobConnection | null>(() => {
      const id = jobId();
      const creds = watch()?.creds;
      return id && creds ? { jobId: id, creds, url: watch()?.url } : null;
    }, { equal: (first, second) => this.sameConnection(first, second) });

    const state = linkedSignal<NatsJobState>(() => ({
      status: connection() === null ? 'idle' : 'running', stage: '', stages: [], pct: 0, error: undefined, result: undefined,
    }));

    effect(onCleanup => {
      const current = connection();
      if (current !== null) {
        onCleanup(this.subscribe(current, state));
      }
    });

    return state.asReadonly();
  }

  private subscribe(job: JobConnection, state: WritableSignal<NatsJobState>): () => void {
    let closed = false;
    let connection: NatsConnection | null = null;

    this.connect(job.creds, job.url).then(opened => {
      if (closed) {
        void opened.close();
        return;
      }
      connection = opened;
      opened.subscribe(`results.${job.jobId}.>`, {
        callback: (error, message) => {
          if (!error && !closed) {
            this.deliver(message, state);
          }
        },
      });
    }).catch(() => {
      if (!closed) {
        this.fail(state, { code: 'job_watch_unavailable', detail: 'Failed to connect to NATS' });
      }
    });

    return () => {
      closed = true;
      void connection?.close();
    };
  }

  private async connect(creds: string, url?: string): Promise<NatsConnection> {
    const { wsconnect, credsAuthenticator } = await import('@nats-io/nats-core');
    return wsconnect({
      servers: url || this.config.natsWsUrl,
      authenticator: credsAuthenticator(new TextEncoder().encode(creds)),
    });
  }

  private deliver(message: Msg, state: WritableSignal<NatsJobState>): void {
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(this.decoder.decode(message.data)) as Record<string, unknown>;
    } catch {
      return;
    }
    if (message.subject.endsWith('.progress')) {
      const stage = data['stage'] as string;
      state.update(previous => ({
        ...previous,
        stage,
        pct: data['pct'] as number,
        stages: previous.stages.includes(stage) ? previous.stages : [...previous.stages, stage],
      }));
    } else if (message.subject.endsWith('.completed')) {
      const result = (data['result'] ?? data) as Record<string, unknown>;
      state.update(previous => ({ ...previous, status: 'completed', pct: 100, result }));
    } else if (message.subject.endsWith('.failed')) {
      this.fail(state, {
        code: typeof data['code'] === 'string' ? data['code'] : null,
        params: (data['params'] ?? null) as Record<string, string | number> | null,
        detail: typeof data['error'] === 'string' ? data['error'] : null,
      });
    }
  }

  private fail(state: WritableSignal<NatsJobState>, failure: Failure): void {
    state.update(previous => ({ ...previous, status: 'failed', error: this.failures.text(failure) }));
  }

  private sameConnection(first: JobConnection | null, second: JobConnection | null): boolean {
    return first?.jobId === second?.jobId && first?.creds === second?.creds && first?.url === second?.url;
  }
}
