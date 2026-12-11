import { Component, booleanAttribute, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus, lucideFolder } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-projects-empty-state',
  imports: [RouterLink, NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCirclePlus, lucideFolder })],
  template: `
    <div class="card flex flex-col items-center justify-center py-20 text-center space-y-4 border-dashed">
      <ng-icon name="lucideFolder" size="3rem" strokeWidth="1.5" class="text-muted-foreground" />
      <div class="space-y-1">
        <h3 class="text-lg font-semibold text-foreground">{{ 'projects:empty.title' | translate }}</h3>
        <p class="text-sm text-muted-foreground max-w-sm">{{ 'projects:empty.description' | translate }}</p>
      </div>
      @if (canCreate()) {
        <a class="btn-primary" routerLink="/projects/create">
          <ng-icon name="lucideCirclePlus" size="1rem" />
          <span>{{ 'projects:newProject' | translate }}</span>
        </a>
      }
    </div>
  `,
})
export class ProjectsEmptyState {
  readonly canCreate = input(false, { transform: booleanAttribute });
}
