import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLock } from '@ng-icons/lucide';
import { PROJECT_BADGE } from '@app/extensions';
import type { Project } from '@features/projects';
import { LazyOutlet } from '@shared/ui/lazy-outlet';

@Component({
  selector: 'ds-project-name',
  imports: [RouterLink, NgIcon, LazyOutlet],
  viewProviders: [provideIcons({ lucideLock })],
  template: `
    <div class="flex items-center gap-2 min-w-0">
      <a [routerLink]="['/projects', project().id]" class="truncate hover:text-brand-teal transition-colors" [class]="nameClass()">
        {{ project().name }}
      </a>
      @if (project().locked) {
        <ng-icon name="lucideLock" size="1rem" class="flex-none text-amber-500" />
      }
      @if (badge) {
        <ds-lazy-outlet [load]="badge" [inputs]="{ project: project() }" />
      }
    </div>
  `,
})
export class ProjectName {
  readonly project = input.required<Project>();
  readonly nameClass = input('');

  protected readonly badge = PROJECT_BADGE;
}
