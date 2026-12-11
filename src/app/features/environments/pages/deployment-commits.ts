import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Skeleton } from '@shared/ui/skeleton';
import { Deployments } from '../data/deployments';
import { DeploymentFacts } from '../domain/deployment-facts';
import type { Deployment } from '../domain/deployment.model';
import { CommitAuthor } from '../ui/commit-author';
import { CommitTitlePipe } from '../ui/commit-title-pipe';
import { ShortShaPipe } from '../ui/short-sha-pipe';

@Component({
  selector: 'ds-deployment-commits',
  imports: [TranslatePipe, Skeleton, CommitAuthor, CommitTitlePipe, ShortShaPipe],
  template: `
    <p class="text-xs font-medium text-muted-foreground">
      @if (brought.isLoading()) {
        <ds-skeleton class="h-3.5 w-28" />
      } @else {
        {{ 'deployments:detail.commits' | translate: { count: commits().length } }}
      }
    </p>
    @if (brought.isLoading()) {
      @for (row of skeletonRows; track row) {
        <div class="flex items-center gap-2.5">
          <ds-skeleton class="h-6 w-6 rounded-full" />
          <ds-skeleton class="h-3.5 w-14" />
          <ds-skeleton class="h-3.5 flex-1" />
        </div>
      }
    }
    @if (brought.data()?.known === false) {
      <p class="text-muted-foreground">{{ 'deployments:detail.unknown' | translate }}</p>
    }
    <ul class="space-y-2">
      @for (row of commits(); track row.commit.sha) {
        <li class="flex items-center gap-2.5">
          <ds-commit-author [commit]="row.commit" size="h-6 w-6" />
          <a [attr.href]="row.url" target="_blank" rel="noreferrer" class="shrink-0 font-mono text-xs text-brand-teal hover:underline">
            {{ row.commit.sha | shortSha }}
          </a>
          <span class="min-w-0 flex-1 truncate">{{ row.commit.message | commitTitle }}</span>
          <span class="shrink-0 text-xs text-muted-foreground">{{ row.commit.author_name }}</span>
        </li>
      }
    </ul>
  `,
  host: { class: 'block min-h-24 space-y-2' },
})
export class DeploymentCommits {
  readonly deployment = input.required<Deployment>();
  readonly envId = input.required<string>();
  readonly projectId = input.required<string>();
  readonly repo = input.required<string | null>();

  protected readonly skeletonRows = [0, 1, 2];
  protected readonly brought = inject(Deployments).commits(
    this.projectId, this.envId, () => this.deployment().commit_before, () => this.deployment().commit_after,
  );
  protected readonly commits = computed(() => [...(this.brought.data()?.commits ?? [])].reverse().map(commit => ({
    commit,
    url: DeploymentFacts.commitUrl(this.repo(), commit.sha, commit.url),
  })));
}
