import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideExternalLink } from '@ng-icons/lucide';
import { tablerBrandGithub } from '@ng-icons/tabler-icons';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { Project } from '@features/projects';

@Component({
  selector: 'ds-github-link',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideExternalLink, tablerBrandGithub })],
  template: `
    @if (project().has_repository) {
      <a
        [href]="'https://github.com/' + project().repo_full_name"
        target="_blank"
        rel="noreferrer"
        [title]="project().repo_full_name ?? ''"
        class="inline-flex items-center gap-1 h-6 px-1.5 rounded-md border border-border dark:border-zinc-700 bg-muted dark:bg-zinc-800 text-muted-foreground dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 hover:text-foreground dark:hover:text-zinc-200 transition-colors"
      >
        <ng-icon name="tablerBrandGithub" size="0.875rem" />
        <ng-icon name="lucideExternalLink" size="0.75rem" class="flex-none" />
      </a>
    } @else {
      <span
        [title]="'projects:list.noRepository' | translate"
        class="inline-flex items-center h-6 px-1.5 rounded-md border border-dashed border-border dark:border-zinc-700 text-muted-foreground/50"
      >
        <ng-icon name="tablerBrandGithub" size="0.875rem" />
      </span>
    }
  `,
})
export class GithubLink {
  readonly project = input.required<Project>();
}
