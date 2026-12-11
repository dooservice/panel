import { Service, inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { LOG_TAIL, LOGS_POLL_MS } from '../domain/constants';
import type { LogTail } from '../domain/environment.model';
import { EnvironmentKeys } from './environment-keys';

@Service()
export class Logs {
  private readonly api = inject(ApiClient);

  /** Polls every few seconds while `streaming`; call it in an injection context. */
  tail(projectId: () => string, envId: () => string, streaming: () => boolean) {
    return injectQuery(() => ({
      queryKey: EnvironmentKeys.logs(projectId(), envId()),
      queryFn: () => this.api.get<LogTail>(`/projects/${projectId()}/environments/${envId()}/logs`, { tail: LOG_TAIL }),
      enabled: Boolean(projectId()) && Boolean(envId()) && streaming(),
      staleTime: 0,
      refetchInterval: streaming() ? LOGS_POLL_MS : false,
    }));
  }
}
