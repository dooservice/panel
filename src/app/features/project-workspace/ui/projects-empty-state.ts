import { Component, booleanAttribute, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus, lucideFolder } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { EmptyState } from '@shared/ui/empty-state';

@Component({
  selector: 'ds-projects-empty-state',
  imports: [RouterLink, NgIcon, TranslatePipe, EmptyState],
  viewProviders: [provideIcons({ lucideCirclePlus, lucideFolder })],
  template: `
    <ds-empty-state icon="lucideFolder" [title]="'projects:empty.title' | translate" [hint]="'projects:empty.description' | translate">
      @if (canCreate()) {
        <a class="btn-primary mt-1" routerLink="/projects/create">
          <ng-icon name="lucideCirclePlus" size="1rem" />
          <span>{{ 'projects:newProject' | translate }}</span>
        </a>
      }
    </ds-empty-state>
  `,
})
export class ProjectsEmptyState {
  readonly canCreate = input(false, { transform: booleanAttribute });
}
