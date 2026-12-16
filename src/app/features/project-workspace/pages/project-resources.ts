import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Environments } from '@features/environments';
import { ProjectLayout, ProjectPermissions, Projects } from '@features/projects';
import { DatabaseHealthCard, EnvironmentLoad, ProjectStorage, ResourcesPanel, StorageHistory } from '@features/resources';

@Component({
  selector: 'ds-project-resources',
  imports: [TranslatePipe, ProjectLayout, DatabaseHealthCard, EnvironmentLoad, ProjectStorage, ResourcesPanel, StorageHistory],
  template: `
    <ds-project-layout [projectId]="projectId()" tab="resources">
      <div class="space-y-4">
        <div class="card">
          <div class="card-content p-5">
            <p class="text-sm font-medium text-foreground">{{ 'resources:project.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'resources:project.hint' | translate }}</p>
          </div>
        </div>

        <ds-resources-panel [projectId]="projectId()" [canManage]="canManage()" />
        @if (loadEnvironments().length > 0) {
          <ds-environment-load [projectId]="projectId()" [environments]="loadEnvironments()" />
        }
        <ds-project-storage [projectId]="projectId()" [agentPk]="project()?.agent_pk" />
        <ds-storage-history [projectId]="projectId()" />

        @if (production(); as production) {
          <ds-database-health-card
            [projectId]="projectId()"
            [environmentId]="production.id"
            [environment]="production.name || production.mode"
          />
        }
      </div>
    </ds-project-layout>
  `,
})
export class ProjectResources {
  readonly projectId = input.required<string>();

  protected readonly project = inject(Projects).byId(this.projectId);
  protected readonly canManage = inject(ProjectPermissions).can('project:update', this.projectId);
  private readonly environments = inject(Environments).list(this.projectId);

  /** Production first: it is the one whose load matters most. */
  protected readonly loadEnvironments = computed(() =>
    [...(this.environments.data() ?? [])]
      .sort((first, second) => Number(second.mode === 'production') - Number(first.mode === 'production'))
      .map(environment => ({ id: environment.id, name: environment.name || environment.mode })));

  protected readonly production = computed(() =>
    (this.environments.data() ?? []).find(environment => environment.mode === 'production'));
}
