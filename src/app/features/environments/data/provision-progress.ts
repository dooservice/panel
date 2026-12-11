import { type Signal, Service, computed, effect, inject, signal, untracked } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query';
import { FailureTexts } from '@core/http/failure-texts';
import { LiveFeed } from '@core/live/live-feed';
import { ActiveOrganization } from '@core/session/active-organization';
import { AgentKeys } from '@features/agents';
import { JobFollower, Jobs, type NatsJobState, type OpenJob } from '@features/jobs';
import { CLOSE_DONE_AFTER_MS, PROVISION_IDLE, PROVISION_POLL_MS } from '../domain/constants';
import type { ProvisionState, ProvisionTracker, TrackedJob } from '../domain/environment.model';
import { EnvironmentKeys } from './environment-keys';

const UNTRACKED: TrackedJob = { jobId: null, watch: null };

/** Reads the API's record besides NATS, so a job whose end was missed live still ends; then refreshes environments and servers. */
@Service()
export class ProvisionProgress {
  private readonly live = inject(LiveFeed);
  private readonly jobs = inject(Jobs);
  private readonly follower = inject(JobFollower);
  private readonly failures = inject(FailureTexts);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  /** Call it in an injection context; with `closeWhenCompleted` a completed job's dialog closes by itself. */
  track(closeWhenCompleted = false): ProvisionTracker {
    const tracked = signal<TrackedJob>(UNTRACKED);
    const jobId = computed(() => tracked().jobId);
    const followed = this.follower.follow(jobId, computed(() => tracked().watch));
    const live = computed(() => followed().status !== 'completed' && followed().status !== 'failed');
    const recorded = this.jobs.one(
      computed(() => (live() ? jobId() ?? '' : '')),
      () => this.live.pollEvery(PROVISION_POLL_MS),
    );
    const state = computed(() => this.stateOf(tracked(), followed(), live() ? recorded.data() : undefined));
    const dismiss = () => tracked.set(UNTRACKED);

    this.refreshWhenEnded(state);
    if (closeWhenCompleted) {
      this.closeWhenCompleted(state, dismiss);
    }
    return {
      state,
      follow: job => tracked.set({ jobId: job.job_id, watch: { creds: job.nats_creds, url: job.nats_ws_url } }),
      dismiss,
    };
  }

  private stateOf(tracked: TrackedJob, followed: NatsJobState, recorded: OpenJob | undefined): ProvisionState {
    if (tracked.jobId === null) {
      return PROVISION_IDLE;
    }
    const recordedEnd = recorded?.status === 'completed' || recorded?.status === 'failed' ? recorded.status : null;
    const status = recordedEnd ?? followed.status;
    return {
      status,
      jobId: tracked.jobId,
      stage: followed.stage,
      stages: followed.stages,
      pct: recordedEnd === 'completed' ? 100 : followed.pct,
      error: followed.error ?? (recorded?.status === 'failed' ? this.failures.ofJob(recorded) : undefined),
    };
  }

  private refreshWhenEnded(state: Signal<ProvisionState>): void {
    let refreshedFor: string | null = null;
    effect(() => {
      const { status, jobId } = state();
      if ((status === 'completed' || status === 'failed') && jobId !== refreshedFor) {
        refreshedFor = jobId;
        untracked(() => {
          void this.queryClient.invalidateQueries({ queryKey: EnvironmentKeys.all });
          const orgId = this.organization.id() ?? '';
          void this.queryClient.invalidateQueries({ queryKey: AgentKeys.servers(orgId) });
          void this.queryClient.invalidateQueries({ queryKey: AgentKeys.placement(orgId) });
        });
      }
    });
  }

  private closeWhenCompleted(state: Signal<ProvisionState>, dismiss: () => void): void {
    effect(onCleanup => {
      if (state().status !== 'completed') {
        return;
      }
      const timer = setTimeout(dismiss, CLOSE_DONE_AFTER_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
