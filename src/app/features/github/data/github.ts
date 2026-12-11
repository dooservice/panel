import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ALL_OWNERS, BRANCHES_STALE_MS, GITHUB_KEY, GITHUB_STALE_MS } from '../domain/constants';
import type {
  CreateGitHubRepoPayload, CreatedGitHubRepo, GitHubOwner, GitHubRepo, GitHubStatus,
} from '../domain/github.model';

/** Every method must run in an injection context, and lives as long as that component. */
@Service()
export class GitHub {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  status() {
    return injectQuery(() => ({
      queryKey: [...GITHUB_KEY, 'status'],
      queryFn: () => this.api.get<GitHubStatus>('/github/connection'),
      staleTime: GITHUB_STALE_MS,
    }));
  }

  disconnect() {
    return injectMutation(() => ({
      mutationFn: () => this.api.delete<{ ok: boolean }>('/github/connection'),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: GITHUB_KEY }),
    }));
  }

  owners(enabled: () => boolean = () => true) {
    return injectQuery(() => ({
      queryKey: [...GITHUB_KEY, 'orgs'],
      queryFn: () => this.api.get<GitHubOwner[]>('/github/orgs'),
      enabled: enabled(),
      staleTime: GITHUB_STALE_MS,
    }));
  }

  /** Every owner's repositories when `owner` is null; nothing while it is undefined. */
  repos(owner: () => string | null | undefined, enabled: () => boolean = () => true) {
    return injectQuery(() => ({
      queryKey: [...GITHUB_KEY, 'repos', owner() ?? ALL_OWNERS],
      queryFn: () => this.api.get<GitHubRepo[]>('/github/repos', { owner: owner() }),
      enabled: enabled() && owner() !== undefined,
      staleTime: GITHUB_STALE_MS,
    }));
  }

  createRepo() {
    return injectMutation(() => ({
      mutationFn: (payload: CreateGitHubRepoPayload) => this.api.post<CreatedGitHubRepo>('/github/repos', payload),
    }));
  }

  branches(repoFullName: () => string | null | undefined) {
    return injectQuery(() => ({
      queryKey: [...GITHUB_KEY, 'branches', repoFullName() ?? ''],
      queryFn: () => this.api.get<string[]>('/github/branches', { repo_full_name: repoFullName() ?? '' }),
      enabled: !!repoFullName(),
      staleTime: BRANCHES_STALE_MS,
    }));
  }
}
