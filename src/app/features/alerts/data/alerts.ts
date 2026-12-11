import { Service, inject } from '@angular/core';
import { injectInfiniteQuery, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { LiveFeed } from '@core/live/live-feed';
import { ActiveOrganization } from '@core/session/active-organization';
import type { Alert, AlertPage, AlertScope } from '../domain/alert.model';
import { HISTORY_PAGE, OPEN_ALERTS_POLL_MS, OPEN_ALERTS_STALE_MS } from '../domain/constants';
import { AlertKeys } from './alert-keys';

/** Call in an injection context. */
@Service()
export class Alerts {
  private readonly api = inject(ApiClient);
  private readonly live = inject(LiveFeed);
  private readonly organization = inject(ActiveOrganization);

  open() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: [...AlertKeys.of(orgId ?? ''), 'open'],
        queryFn: () => this.api.get<Alert[]>('/alerts', { org_id: orgId }),
        enabled: orgId !== null,
        staleTime: OPEN_ALERTS_STALE_MS,
        refetchInterval: () => this.live.pollEvery(OPEN_ALERTS_POLL_MS),
      };
    });
  }

  /** The open alerts of one server or one project; nothing is asked until the scope names one. */
  scoped(scope: () => AlertScope) {
    return injectQuery(() => {
      const orgId = this.organization.id();
      const { agentId, projectId } = scope();
      return {
        queryKey: [...AlertKeys.of(orgId ?? ''), 'scoped', agentId ?? '', projectId ?? ''],
        queryFn: () => this.api.get<Alert[]>('/alerts', { org_id: orgId, agent_id: agentId, project_id: projectId }),
        enabled: orgId !== null && Boolean(agentId || projectId),
        staleTime: OPEN_ALERTS_STALE_MS,
        refetchInterval: () => this.live.pollEvery(OPEN_ALERTS_POLL_MS),
      };
    });
  }

  /** Newest first, a page at a time. */
  history(scope: () => AlertScope) {
    return injectInfiniteQuery(() => {
      const orgId = this.organization.id();
      const { agentId, projectId } = scope();
      return {
        queryKey: [...AlertKeys.of(orgId ?? ''), 'history', agentId ?? '', projectId ?? ''],
        queryFn: ({ pageParam }: { pageParam: string }) => this.api.get<AlertPage>('/alerts/history', {
          org_id: orgId, agent_id: agentId, project_id: projectId, limit: HISTORY_PAGE, before: pageParam,
        }),
        initialPageParam: '',
        getNextPageParam: (page: AlertPage) => page.next_before ?? undefined,
        select: data => data.pages.flatMap(page => page.items),
        enabled: orgId !== null,
      };
    });
  }
}
