import { Component, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitCommitHorizontal } from '@ng-icons/lucide';
import { DeploymentDetailDialog } from '@features/environments';
import type { LastCommit } from '../domain/workspace.model';

@Component({
  selector: 'ds-commit-badge',
  imports: [NgIcon, DeploymentDetailDialog],
  viewProviders: [provideIcons({ lucideGitCommitHorizontal })],
  template: `
    <button
      type="button"
      [title]="last().title || last().sha"
      class="inline-flex h-6 flex-none items-center gap-1 rounded-md border border-border bg-muted px-1.5 font-mono text-xs text-foreground transition-colors hover:border-zinc-300 hover:text-brand-teal dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
      (click)="open.set(true)"
    >
      <ng-icon name="lucideGitCommitHorizontal" size="0.875rem" class="flex-none" />
      {{ last().shortSha }}
    </button>
    @if (open()) {
      <ds-deployment-detail-dialog
        [deployment]="last().deployment"
        [env]="last().environment"
        [projectId]="last().projectId"
        (closed)="open.set(false)"
      />
    }
  `,
})
export class CommitBadge {
  readonly last = input.required<LastCommit>();

  protected readonly open = signal(false);
}
