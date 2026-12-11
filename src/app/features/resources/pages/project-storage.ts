import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ServerUsage } from '../data/server-usage';
import { ProjectStorageBreakdown } from '../ui/project-storage-breakdown';

/** Nothing until the server has measured the environments. */
@Component({
  selector: 'ds-project-storage',
  imports: [TranslatePipe, ProjectStorageBreakdown],
  template: `
    @if (project(); as current) {
      <div class="card">
        <div class="p-5">
          <p class="mb-3 text-sm font-medium text-foreground">{{ 'resources:storage.byEnvironment' | translate }}</p>
          <ds-project-storage-breakdown [projects]="[current]" [totalGb]="current.total_gb" expanded />
          <p class="mt-3 text-xs text-muted-foreground">{{ 'resources:storage.freshness' | translate }}</p>
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
})
export class ProjectStorage {
  private readonly usage = inject(ServerUsage);

  readonly projectId = input.required<string>();
  readonly agentPk = input<string>();

  private readonly storage = this.usage.storage(this.agentPk);

  protected readonly project = computed(() => {
    const project = this.storage.data()?.projects.find(candidate => candidate.project_id === this.projectId());
    return project && project.environments.length > 0 ? project : null;
  });
}
