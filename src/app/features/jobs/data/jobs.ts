import { Service, inject, type Signal } from '@angular/core';
import { injectInfiniteQuery, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { LiveFeed } from '@core/live/live-feed';
import { OPEN_JOBS_KEY } from '@core/query/query.constants';
import { ActiveOrganization } from '@core/session/active-organization';
import {
  HISTORY_POLL_MS, JOB_POLL_MS, OPEN_JOBS_BUSY_POLL_MS, OPEN_JOBS_IDLE_POLL_MS, PAGE,
} from '../domain/constants';
import { JobStatus } from '../domain/job-status';
import type { HistoryFilter, HistoryPage, OpenJob } from '../domain/job.model';

@Service()
export class Jobs {
  private readonly api = inject(ApiClient);
  private readonly live = inject(LiveFeed);
  private readonly organization = inject(ActiveOrganization);

  readonly open = injectQuery(() => ({
    queryKey: OPEN_JOBS_KEY,
    queryFn: () => this.api.get<OpenJob[]>('/jobs'),
    refetchInterval: query => {
      const busy = (query.state.data ?? []).some(job => JobStatus.isRunning(job));
      return this.live.pollEvery(busy ? OPEN_JOBS_BUSY_POLL_MS : OPEN_JOBS_IDLE_POLL_MS);
    },
  }));

  /** One job, polled every `pollEvery()` until it ends, rarely while live notices refresh it; call it in an injection context. */
  one(jobId: Signal<string>, pollEvery: () => number = () => this.live.pollEvery(JOB_POLL_MS)) {
    return injectQuery(() => ({
      queryKey: ['jobs', jobId()],
      queryFn: () => this.api.get<OpenJob>(`/jobs/${jobId()}`),
      enabled: jobId() !== '',
      refetchInterval: query => (query.state.data && !JobStatus.isRunning(query.state.data) ? false : pollEvery()),
    }));
  }

  /** Call it in an injection context. */
  history(filter: Signal<HistoryFilter>) {
    return injectInfiniteQuery(() => {
      const orgId = this.organization.id();
      const { agentId, status, kind } = filter();
      return {
        queryKey: ['jobs', 'history', orgId, agentId, status, kind] as const,
        queryFn: ({ pageParam }: { pageParam: string }) => this.api.get<HistoryPage>('/jobs/history', {
          org_id: orgId ?? '', limit: PAGE, agent_id: agentId, status, kind, before: pageParam,
        }),
        initialPageParam: '',
        getNextPageParam: (lastPage: HistoryPage) => lastPage.next_before ?? undefined,
        enabled: orgId !== null,
        placeholderData: keepPreviousData,
        refetchInterval: () => this.live.pollEvery(HISTORY_POLL_MS),
      };
    });
  }
}
