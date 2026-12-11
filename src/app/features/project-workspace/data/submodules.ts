import { Service, type Signal, effect, inject, untracked } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { FailureText } from '@core/http/failure.model';
import { FailureTexts } from '@core/http/failure-texts';
import { Translations } from '@core/i18n/translations';
import { LiveFeed } from '@core/live/live-feed';
import { JobStatus, Jobs } from '@features/jobs';
import {
  ACTIVITY_BUSY_POLL_MS, ACTIVITY_IDLE_POLL_MS, CANDIDATES_STALE_MS, JOB_POLL_MS, SEARCH_MIN_LENGTH, SEARCH_STALE_MS,
} from '../domain/constants';
import type {
  JobStarted, NewSubmodule, RepoBranches, RepoCandidate, Submodule, SubmoduleActivity, UpdatePlan, UpdateStarted,
} from '../domain/submodule.model';
import { WorkspaceKeys } from './workspace-keys';

/** Call each method in an injection context. */
@Service()
export class Submodules {
  private readonly api = inject(ApiClient);
  private readonly live = inject(LiveFeed);
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);
  private readonly jobs = inject(Jobs);
  private readonly queryClient = inject(QueryClient);

  list(projectId: () => string, environmentId: () => string) {
    return injectQuery(() => {
      const root = this.root(projectId(), environmentId());
      return {
        queryKey: WorkspaceKeys.environmentSubmodules(projectId(), environmentId()),
        queryFn: () => this.api.get<Submodule[]>(root),
        enabled: Boolean(projectId()) && Boolean(environmentId()),
      };
    });
  }

  /** When the job ends, the list is read again. */
  activity(projectId: () => string, environmentId: () => string) {
    return injectQuery(() => {
      const listKey = WorkspaceKeys.environmentSubmodules(projectId(), environmentId());
      const activityKey = [...listKey, 'activity'];
      const root = this.root(projectId(), environmentId());
      return {
        queryKey: activityKey,
        queryFn: async () => {
          const previous = this.queryClient.getQueryData<SubmoduleActivity>(activityKey);
          const activity = await this.api.get<SubmoduleActivity>(`${root}/activity`);
          if (previous?.job_id && !activity.job_id) {
            await this.queryClient.invalidateQueries({ queryKey: listKey, exact: true });
          }
          return activity;
        },
        enabled: Boolean(projectId()) && Boolean(environmentId()),
        refetchInterval: query => this.live.pollEvery(query.state.data?.job_id ? ACTIVITY_BUSY_POLL_MS : ACTIVITY_IDLE_POLL_MS),
      };
    });
  }

  add(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (submodule: NewSubmodule) => this.api.post<JobStarted>(this.root(projectId(), environmentId()), submodule),
    }));
  }

  remove(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (submoduleId: string) => this.api.delete<JobStarted>(`${this.root(projectId(), environmentId())}/${submoduleId}`),
    }));
  }

  /** Without a submodule id, plans every submodule. */
  planUpdates(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (submoduleId?: string) =>
        this.api.get<UpdatePlan>(`${this.root(projectId(), environmentId())}/updates`, { submodule_id: submoduleId }),
    }));
  }

  applyUpdates(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (submoduleId?: string) =>
        this.api.post<UpdateStarted>(`${this.root(projectId(), environmentId())}/${submoduleId ? `${submoduleId}/update` : 'update'}`),
    }));
  }

  installKey(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (submoduleId: string) => this.api.post<unknown>(`${this.root(projectId(), environmentId())}/${submoduleId}/key`),
      onSuccess: () => this.queryClient.invalidateQueries({
        queryKey: WorkspaceKeys.environmentSubmodules(projectId(), environmentId()),
      }),
    }));
  }

  /** For a repository that is not a submodule yet. */
  installRepoKey(projectId: () => string, environmentId: () => string) {
    return injectMutation(() => ({
      mutationFn: (repoUrl: string) =>
        this.api.post<RepoBranches>(`${this.root(projectId(), environmentId())}/install-key`, { repo_url: repoUrl }),
    }));
  }

  branches(projectId: () => string, environmentId: () => string, repoUrl: () => string) {
    return injectQuery(() => {
      const root = this.root(projectId(), environmentId());
      const url = repoUrl();
      return {
        queryKey: [...WorkspaceKeys.environmentSubmodules(projectId(), environmentId()), 'branches', url],
        queryFn: () => this.api.post<RepoBranches>(`${root}/branches`, { repo_url: url }),
      };
    });
  }

  /** The connected GitHub account's repositories. */
  candidates(projectId: () => string, environmentId: () => string) {
    return injectQuery(() => {
      const root = this.root(projectId(), environmentId());
      return {
        queryKey: [...WorkspaceKeys.environmentSubmodules(projectId(), environmentId()), 'candidates'],
        queryFn: () => this.api.get<RepoCandidate[]>(`${root}/candidates`),
        staleTime: CANDIDATES_STALE_MS,
      };
    });
  }

  search(projectId: () => string, environmentId: () => string, text: () => string) {
    return injectQuery(() => {
      const root = this.root(projectId(), environmentId());
      const query = text();
      return {
        queryKey: [...WorkspaceKeys.environmentSubmodules(projectId(), environmentId()), 'search', query],
        queryFn: () => this.api.get<RepoCandidate[]>(`${root}/candidates`, { query }),
        enabled: query.length >= SEARCH_MIN_LENGTH,
        staleTime: SEARCH_STALE_MS,
      };
    });
  }

  /** Follows a job until it ends, then reads the submodules again and calls `ended` with its failure or null. */
  watchJob(jobId: Signal<string>, ended: (failure: FailureText | null) => void): void {
    const job = this.jobs.one(jobId, () => this.live.pollEvery(JOB_POLL_MS));
    let endedFor = '';
    effect(() => {
      const current = job.data();
      if (current && !JobStatus.isRunning(current) && current.id !== endedFor) {
        endedFor = current.id;
        const failure = current.status === 'failed' ? this.failures.ofJob(current) : null;
        untracked(() => {
          void this.queryClient.invalidateQueries({ queryKey: WorkspaceKeys.submodules }).then(() => ended(failure));
        });
      }
    });
  }

  showFailure(key: string, error: Error): void {
    toast.error(this.translations.translate(`projects:submodules.${key}`), { description: this.failures.messageOf(error, error.message) });
  }

  private root(projectId: string, environmentId: string): string {
    return `/projects/${projectId}/environments/${environmentId}/submodules`;
  }
}
