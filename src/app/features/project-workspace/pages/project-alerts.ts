import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { AlertList } from '@features/alerts';
import { ProjectLayout } from '@features/projects';

@Component({
  selector: 'ds-project-alerts',
  imports: [TranslatePipe, AlertList, ProjectLayout],
  template: `
    <ds-project-layout [projectId]="projectId()" tab="alerts">
      <div class="space-y-4">
        <div class="card">
          <div class="card-content p-5">
            <p class="text-sm font-medium text-foreground">{{ 'projects:alerts.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'projects:alerts.hint' | translate }}</p>
          </div>
        </div>
        <ds-alert-list [scope]="scope()" />
      </div>
    </ds-project-layout>
  `,
})
export class ProjectAlerts {
  readonly projectId = input.required<string>();

  protected readonly scope = computed(() => ({ projectId: this.projectId() }));
}
