import { Component, computed, input } from '@angular/core';
import { DeploymentFacts } from '../domain/deployment-facts';
import type { RepoCommit } from '../domain/deployment.model';

@Component({
  selector: 'ds-commit-author',
  template: `
    @if (commit()?.avatar_url; as avatar) {
      <img [src]="avatar" [alt]="name()" class="shrink-0 rounded-full border border-border" [class]="size()" />
    } @else {
      <span
        class="inline-flex shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground"
        [class]="size()"
      >
        {{ name().slice(0, 1) }}
      </span>
    }
  `,
  host: { class: 'contents' },
})
export class CommitAuthor {
  readonly commit = input<RepoCommit | null>();
  readonly size = input('h-8 w-8');

  protected readonly name = computed(() => DeploymentFacts.author(this.commit()) || '?');
}
