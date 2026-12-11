import { HttpClient, HttpErrorResponse, HttpParams, HttpStatusCode } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';
import { StepUp } from '../auth/step-up';
import { ApiError } from './api-error';
import type { Failure } from './failure.model';
import { FailureTexts } from './failure-texts';
import { UNLOCK_REQUIRED, UNLOCK_ROUTE } from './http.constants';

/** Query values the API takes; empty ones are left out. */
export type QueryValues = Record<string, string | number | boolean | null | undefined>;

/** A request refused until the second factor is confirmed again is sent once more after the person confirms it. */
@Service()
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly stepUp = inject(StepUp);
  private readonly failures = inject(FailureTexts);

  get<T>(path: string, query?: QueryValues): Promise<T> {
    return this.send(path, () => this.http.get<T>(path, { params: this.params(query) }));
  }

  post<T>(path: string, body: unknown = {}, query?: QueryValues): Promise<T> {
    return this.send(path, () => this.http.post<T>(path, body, { params: this.params(query) }));
  }

  put<T>(path: string, body: unknown = {}, query?: QueryValues): Promise<T> {
    return this.send(path, () => this.http.put<T>(path, body, { params: this.params(query) }));
  }

  patch<T>(path: string, body: unknown = {}, query?: QueryValues): Promise<T> {
    return this.send(path, () => this.http.patch<T>(path, body, { params: this.params(query) }));
  }

  delete<T>(path: string, query?: QueryValues): Promise<T> {
    return this.send(path, () => this.http.delete<T>(path, { params: this.params(query) }));
  }

  private async send<T>(path: string, request: () => Observable<T>, retried = false): Promise<T> {
    try {
      return await firstValueFrom(request());
    } catch (error) {
      const apiError = this.toApiError(error);
      if (!retried && this.asksToUnlock(path, apiError) && await this.stepUp.confirm()) {
        return this.send(path, request, true);
      }
      throw apiError;
    }
  }

  private asksToUnlock(path: string, error: Error): boolean {
    return error instanceof ApiError
      && error.status === HttpStatusCode.Forbidden
      && error.problem.code === UNLOCK_REQUIRED
      && !path.endsWith(UNLOCK_ROUTE);
  }

  private toApiError(error: unknown): Error {
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error ? error : new Error(String(error));
    }
    const problem = this.problemOf(error.error);
    const raw = problem.detail;
    const message = this.failures.worded(problem) ?? (typeof raw === 'string' ? raw : error.message);
    return new ApiError(error.status, problem, message);
  }

  private problemOf(body: unknown): Failure {
    if (typeof body !== 'object' || body === null) {
      return {};
    }
    const data = body as Record<string, unknown>;
    const detail = data['detail'] ?? data['message'] ?? data['error'];
    return {
      code: typeof data['code'] === 'string' ? data['code'] : null,
      params: (data['params'] ?? null) as Failure['params'],
      detail: typeof detail === 'string' ? detail : null,
      fields: Array.isArray(data['fields']) ? data['fields'] as Failure['fields'] : [],
    };
  }

  private params(query?: QueryValues): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }
}
