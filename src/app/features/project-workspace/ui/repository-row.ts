import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitFork, lucideLock } from '@ng-icons/lucide';
import { tablerBrandGithub } from '@ng-icons/tabler-icons';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import type { RepoCandidate } from '../domain/submodule.model';

@Component({
  selector: 'ds-repository-row',
  imports: [NgIcon, TranslatePipe, Badge],
  viewProviders: [provideIcons({ lucideGitFork, lucideLock, tablerBrandGithub })],
  template: `
    <button
      type="button"
      class="flex w-full items-start gap-3 border-b border-border px-3 py-2.5 text-left last:border-b-0 hover:bg-muted disabled:cursor-wait"
      (click)="picked.emit()"
    >
      <ng-icon name="tablerBrandGithub" size="1rem" class="mt-0.5 shrink-0 text-muted-foreground" />
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-1.5 text-sm">
          <span class="truncate text-muted-foreground">{{ owner() }}/</span>
          <span class="truncate font-medium text-foreground">{{ name() }}</span>
          @if (candidate().private) {
            <ds-badge variant="muted"><ng-icon name="lucideLock" size="0.75rem" />{{ 'projects:submodules.private' | translate }}</ds-badge>
          }
          @if (candidate().fork) {
            <ds-badge variant="muted"><ng-icon name="lucideGitFork" size="0.75rem" />{{ 'projects:submodules.fork' | translate }}</ds-badge>
          }
        </span>
        @if (candidate().description) {
          <span class="mt-0.5 block truncate text-xs text-muted-foreground">{{ candidate().description }}</span>
        }
      </span>
    </button>
  `,
})
export class RepositoryRow {
  readonly candidate = input.required<RepoCandidate>();
  readonly picked = output();

  protected readonly owner = computed(() => this.candidate().full_name.split('/')[0]);
  protected readonly name = computed(() => this.candidate().full_name.split('/')[1]);
}
