import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { Api } from '@core/http/api-schemas';
import { EnvironmentKeys } from './environment-keys';

/** Every method must run in an injection context. */
@Service()
export class CustomDomains {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  set(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ envId, domain }: { envId: string; domain: string }) =>
        this.api.put<Api<'CustomDomainReply'>>(this.domainPath(projectId(), envId), { domain }),
      onSuccess: () => this.refresh(projectId()),
    }));
  }

  remove(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (envId: string) => this.api.delete<Api<'DomainRemovedResponse'>>(this.domainPath(projectId(), envId)),
      onSuccess: () => this.refresh(projectId()),
    }));
  }

  verify(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (envId: string) => this.api.post<Api<'CustomDomainReply'>>(`${this.domainPath(projectId(), envId)}/verify`),
      onSuccess: () => this.refresh(projectId()),
    }));
  }

  private refresh(projectId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: EnvironmentKeys.list(projectId) });
  }

  private domainPath(projectId: string, envId: string): string {
    return `/projects/${projectId}/environments/${envId}/domain`;
  }
}
