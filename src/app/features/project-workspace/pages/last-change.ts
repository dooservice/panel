import { Component, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitBranch } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { CommitAuthor, DeploymentDetailDialog } from '@features/environments';
import type { LastCommit } from '../domain/workspace.model';

@Component({
  selector: 'ds-last-change',
  imports: [NgIcon, TranslatePipe, CommitAuthor, DeploymentDetailDialog],
  viewProviders: [provideIcons({ lucideGitBranch })],
  template: `
    @if (last(); as last) {
      <button
        type="button"
        [title]="last.title || last.sha"
        class="grid h-full w-full min-w-0 cursor-pointer grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-0.5 px-5 py-3.5 text-left transition-colors hover:bg-muted dark:hover:bg-zinc-800/60"
        (click)="open.set(true)"
      >
        <ds-commit-author [commit]="last.deployment.commit" size="h-6 w-6" />
        <span class="truncate text-sm font-medium">{{ last.title || '—' }}</span>
        <span></span>
        <span class="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
          <ng-icon name="lucideGitBranch" size="0.875rem" class="flex-none" />
          <span class="truncate">{{ last.deployment.branch }}</span>
          <span class="flex-none font-mono">· {{ last.shortSha }}</span>
        </span>
      </button>
      @if (open()) {
        <ds-deployment-detail-dialog
          [deployment]="last.deployment"
          [env]="last.environment"
          [projectId]="last.projectId"
          (closed)="open.set(false)"
        />
      }
    } @else {
      <div class="min-w-0 px-5 py-3.5">
        <p class="text-sm text-muted-foreground">{{ 'projects:list.noDeployment' | translate }}</p>
        <p class="text-xs text-muted-foreground">{{ 'projects:card.firstDeploy' | translate }}</p>
      </div>
    }
  `,
})
export class LastChange {
  readonly last = input.required<LastCommit | null>();

  protected readonly open = signal(false);
}
