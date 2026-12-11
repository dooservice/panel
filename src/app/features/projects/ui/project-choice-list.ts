import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { ChoiceState, Project } from '../domain/project.model';
import { ChoiceBox } from './choice-box';

@Component({
  selector: 'ds-project-choice-list',
  imports: [ChoiceBox, TranslatePipe],
  template: `
    <div class="flex items-center gap-2.5 border-b border-border bg-muted/60 px-3 py-2">
      <button type="button" class="flex items-center" [attr.aria-label]="'orgs:members.selectAll' | translate" (click)="allToggle.emit()">
        <ds-choice-box [state]="allState()" />
      </button>
      <span class="text-xs font-medium text-muted-foreground">{{ 'orgs:members.project' | translate }}</span>
      <span class="ml-auto shrink-0 text-xs font-medium text-muted-foreground">{{ 'orgs:members.version' | translate }}</span>
    </div>
    <ul class="max-h-56 divide-y divide-border/60 overflow-y-auto">
      @for (project of projects(); track project.id) {
        <li>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-muted"
            (click)="projectToggle.emit(project.id)"
          >
            <ds-choice-box [state]="chosen().has(project.id) ? 'on' : 'off'" />
            <span class="truncate text-sm">{{ project.name }}</span>
            <span class="ml-auto shrink-0 font-mono text-xs text-muted-foreground">{{ project.odoo_version }}</span>
          </button>
        </li>
      }
    </ul>
  `,
  host: { class: 'block overflow-hidden rounded-md border border-border bg-card' },
})
export class ProjectChoiceList {
  readonly projects = input.required<Project[]>();
  readonly chosen = input.required<ReadonlySet<string>>();
  readonly allState = input.required<ChoiceState>();
  readonly projectToggle = output<string>();
  readonly allToggle = output();
}
