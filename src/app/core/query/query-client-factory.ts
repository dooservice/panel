import { HttpStatusCode } from '@angular/common/http';
import { Service } from '@angular/core';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/angular-query';
import { ApiError } from '../http/api-error';
import { SESSION_KEY } from '../session/session.constants';
import { OPEN_JOBS_KEY, SECOND_FACTOR_NEEDED, SESSION_GONE, STALE_AFTER_MS } from './query.constants';

/** The one QueryClient: it notices an ended session and a started job from any request. */
@Service()
export class QueryClientFactory {
  create(): QueryClient {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError: error => this.followSession(client, error) }),
      mutationCache: new MutationCache({
        onError: error => this.followSession(client, error),
        onSuccess: data => this.showStartedJob(client, data),
      }),
      defaultOptions: {
        queries: {
          staleTime: STALE_AFTER_MS,
          retry: (failures, error) => failures < 1 && this.mayRetry(error),
        },
      },
    });
    return client;
  }

  private followSession(client: QueryClient, error: Error): void {
    const apiError = ApiError.from(error);
    const code = apiError?.problem.code ?? '';
    if (apiError?.status === HttpStatusCode.Unauthorized && SESSION_GONE.has(code)) {
      client.setQueryData(SESSION_KEY, null);
    }
    if (apiError?.status === HttpStatusCode.Forbidden && SECOND_FACTOR_NEEDED.has(code)) {
      void client.invalidateQueries({ queryKey: SESSION_KEY });
    }
  }

  private showStartedJob(client: QueryClient, data: unknown): void {
    if (typeof data === 'object' && data !== null && ('job_id' in data || 'env_job_id' in data)) {
      void client.invalidateQueries({ queryKey: OPEN_JOBS_KEY });
    }
  }

  private mayRetry(error: Error): boolean {
    const status = ApiError.from(error)?.status;
    return status === undefined || status >= HttpStatusCode.InternalServerError;
  }
}
