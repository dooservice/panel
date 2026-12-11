import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight, lucideGitCommitHorizontal } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { StatusDot } from '@shared/ui/status-dot';
import { DEPLOYMENT_TONES } from '../domain/constants';
import { DeploymentFacts } from '../domain/deployment-facts';
import type { Deployment } from '../domain/deployment.model';
import { CommitAuthor } from './commit-author';
import { CommitTitlePipe } from './commit-title-pipe';
import { RelativeTimePipe } from './relative-time-pipe';
import { ShortShaPipe } from './short-sha-pipe';

@Component({
  selector: 'ds-deployment-card',
  imports: [NgIcon, TranslatePipe, StatusDot, CommitAuthor, CommitTitlePipe, RelativeTimePipe, ShortShaPipe],
  viewProviders: [provideIcons({ lucideChevronRight, lucideGitCommitHorizontal })],
  template: `
    <ds-commit-author [commit]="deployment().commit" />
    <div class="min-w-0 flex-1 space-y-1">
      <p class="truncate text-sm">
        <span class="font-medium text-foreground">{{ author() || ('deployments:unknownAuthor' | translate) }}</span>
        <span class="text-muted-foreground">
          · {{ deployment().created_at | relativeTime }}@if (deployment().branch; as branch) { · {{ branch }}}
        </span>
        @if (sha()) {
          <span class="text-muted-foreground"> · </span>
          @if (url(); as url) {
            <a [href]="url" target="_blank" rel="noreferrer" class="font-mono text-xs text-brand-teal hover:underline" (click)="$event.stopPropagation()">
              {{ sha() | shortSha }}
            </a>
          } @else {
            <span class="font-mono text-xs text-muted-foreground">{{ sha() | shortSha }}</span>
          }
        }
      </p>
      <div class="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <ng-icon name="lucideGitCommitHorizontal" size="0.875rem" class="shrink-0" />
        <span class="truncate">
          @if (deployment().commit; as commit) {
            {{ commit.message | commitTitle }}
          } @else {
            {{ 'deployments:commitUnavailable' | translate }}
          }
        </span>
      </div>
    </div>
    <ds-status-dot
      class="shrink-0 text-sm"
      [tone]="tones[deployment().status]"
      [label]="'deployments:statuses.' + deployment().status | translate"
    />
    <ng-icon name="lucideChevronRight" size="1rem" class="shrink-0 text-muted-foreground" />
  `,
  host: {
    role: 'button',
    tabindex: '0',
    class: 'flex w-full cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-4 py-3 text-left transition-colors '
      + 'hover:bg-muted dark:border-zinc-700 dark:hover:bg-zinc-800/50',
    '(click)': 'opened.emit()',
    '(mouseenter)': 'approached.emit()',
    '(focus)': 'approached.emit()',
    '(keydown.enter)': 'openFromKey($event)',
    '(keydown.space)': 'openFromKey($event)',
  },
})
export class DeploymentCard {
  readonly deployment = input.required<Deployment>();
  readonly repo = input.required<string | null>();
  readonly opened = output();
  /** The pointer or focus reached the card: its commits may be read ahead. */
  readonly approached = output();

  protected readonly tones = DEPLOYMENT_TONES;
  protected readonly author = computed(() => DeploymentFacts.author(this.deployment().commit));
  protected readonly sha = computed(() => DeploymentFacts.takenCommit(this.deployment()));
  protected readonly url = computed(() => DeploymentFacts.commitUrl(this.repo(), this.sha(), this.deployment().commit?.url));

  protected openFromKey(event: Event): void {
    event.preventDefault();
    this.opened.emit();
  }
}
