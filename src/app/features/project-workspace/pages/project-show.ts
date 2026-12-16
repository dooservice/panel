import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FailureToast } from '@core/http/failure-toast';
import {
  type CloneRequest, type EnvTabId, EnvBackupsTab, EnvDeploymentsTab, EnvLogsTab, EnvOverviewTab,
  EnvSettingsTab, EnvSidebar, EnvTabNav, Environments, NoEnvsPlaceholder, type ProvisionEnvPayload,
  ProvisionDialog, ProvisionProgress, ProvisionProgressModal,
} from '@features/environments';
import { EnvConsoleTab } from '@features/environments/console';
import { ProjectLayout, ProjectPermissions, Projects } from '@features/projects';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { ProjectOverviews } from '../data/project-overviews';
import { ProjectShowSkeleton } from '../ui/project-show-skeleton';
import { EnvAddonsTab } from './env-addons-tab';

@Component({
  selector: 'ds-project-show',
  imports: [
    EnvBackupsTab, EnvConsoleTab, EnvDeploymentsTab, EnvLogsTab, EnvOverviewTab, EnvSettingsTab, EnvSidebar, EnvTabNav, NoEnvsPlaceholder,
    ProvisionDialog, ProvisionProgressModal, ProjectLayout, ContentSkeleton, EnvAddonsTab, ProjectShowSkeleton,
  ],
  template: `
    <ds-project-layout [projectId]="projectId()" tab="environments">
      @if (stillAsking()) {
        <ds-project-show-skeleton />
      } @else {
        <div class="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <ds-env-sidebar
            [environments]="environments()"
            [selectedEnvId]="selectedEnv()?.id ?? null"
            [projectId]="projectId()"
            (selected)="select($event)"
            (add)="adding.set(true)"
          />

          <div class="hidden w-px self-stretch bg-zinc-200 dark:bg-zinc-700 md:block"></div>

          <div class="w-full min-w-0 flex-1">
            <ds-env-tab-nav
              [activeTab]="visibleTab()"
              [hideSettings]="!showSettings()"
              [hideConsole]="!showConsole()"
              [hideAddons]="!showAddons()"
              (tabChange)="openTab($event)"
            />
            <div class="pt-5">
              @switch (visibleTab()) {
                @case ('overview') {
                  @if (selectedEnv(); as env) {
                    <ds-env-overview-tab [env]="env" [projectId]="projectId()" />
                  } @else {
                    <ds-no-envs-placeholder />
                  }
                }
                @case ('addons') {
                  <ds-env-addons-tab [env]="selectedEnv()" [projectId]="projectId()" [canManage]="canManageAddons()" />
                }
                @case ('logs') {
                  <ds-env-logs-tab [env]="selectedEnv()" [projectId]="projectId()" />
                }
                @case ('console') {
                  @defer {
                    <ds-env-console-tab
                      [env]="selectedEnv()"
                      [projectId]="projectId()"
                      [capabilities]="capabilities()"
                      [canProduction]="canProduction()"
                      [canCopy]="canCopy()"
                      [copying]="cloning.isPending()"
                      (copyRequested)="copyProduction()"
                    />
                  } @loading {
                    <ds-content-skeleton />
                  }
                }
                @case ('backups') {
                  <ds-env-backups-tab [env]="selectedEnv()" [projectId]="projectId()" />
                }
                @case ('deployments') {
                  <ds-env-deployments-tab [env]="selectedEnv()" [projectId]="projectId()" />
                }
                @case ('settings') {
                  <ds-env-settings-tab [env]="selectedEnv()" [projectId]="projectId()" />
                }
              }
            </div>
          </div>
        </div>
      }

      <ds-provision-dialog
        [open]="adding()"
        [projectId]="projectId()"
        [production]="production()"
        (closed)="adding.set(false)"
        (submitted)="provisionEnvironment($event)"
        (cloned)="cloneEnvironment($event)"
      />
      <ds-provision-progress-modal [tracker]="progress" />
    </ds-project-layout>
  `,
})
export class ProjectShow {
  private readonly router = inject(Router);
  private readonly failureToast = inject(FailureToast);
  private readonly permissions = inject(ProjectPermissions);
  private readonly environmentData = inject(Environments);
  private readonly projectData = inject(Projects);

  readonly projectId = input.required<string>();
  /** From `?tab=`. */
  readonly tab = input<EnvTabId>();
  /** From the address's `env`. */
  readonly env = input<string>();

  private readonly projects = this.projectData.list();
  private readonly project = computed(() => this.projects.data()?.find(project => project.id === this.projectId()) ?? null);
  private readonly overview = inject(ProjectOverviews).of(this.projectId);
  private readonly environmentList = this.environmentData.list(this.projectId, () => !this.overview.isPending());
  private readonly creation = this.environmentData.provision();
  protected readonly cloning = this.environmentData.clone(this.projectId);
  protected readonly progress = inject(ProvisionProgress).track(true);

  private readonly chosenEnvId = linkedSignal(() => this.env() ?? null);
  protected readonly activeTab = linkedSignal<EnvTabId>(() => this.tab() ?? 'overview');
  protected readonly adding = signal(false);

  protected readonly environments = computed(() => this.environmentList.data() ?? []);
  protected readonly selectedEnv = computed(() =>
    this.environments().find(environment => environment.id === this.chosenEnvId()) ?? this.environments()[0] ?? null);
  protected readonly production = computed(() =>
    this.environments().find(environment => environment.mode === 'production') ?? null);
  protected readonly stillAsking = computed(() =>
    this.environmentList.isPending() || this.projects.isPending() || this.overview.isPending());

  private readonly canOperate = this.permissions.can('environment:operate', this.projectId);
  private readonly canConsole = this.permissions.canWhenUnlocked('environment:console', this.projectId);
  protected readonly showAddons = this.permissions.can('submodule:read', this.projectId);
  protected readonly canManageAddons = this.permissions.canWhenUnlocked('submodule:manage', this.projectId);
  protected readonly canCopy = this.permissions.canWhenUnlocked('environment:create', this.projectId);
  protected readonly canProduction = this.permissions.canWhenUnlocked('environment:console:production', this.projectId);
  protected readonly capabilities = computed(() => this.overview.data()?.server.capabilities ?? []);
  protected readonly showSettings = computed(() => this.canOperate() && !this.project()?.locked);
  protected readonly showConsole = computed(() => this.canConsole() && this.capabilities().includes('console/1'));
  protected readonly visibleTab = computed<EnvTabId>(() => {
    const tab = this.activeTab();
    const hidden = (tab === 'settings' && !this.showSettings())
      || (tab === 'console' && !this.showConsole())
      || (tab === 'addons' && !this.showAddons());
    return hidden ? 'overview' : tab;
  });

  /** Keeps the tab, so the same view can be compared across environments. */
  protected select(environmentId: string): void {
    this.chosenEnvId.set(environmentId);
    this.remember({ env: environmentId });
  }

  protected openTab(tab: EnvTabId): void {
    this.activeTab.set(tab);
    this.remember({ tab });
  }

  protected provisionEnvironment(payload: ProvisionEnvPayload): void {
    this.adding.set(false);
    this.creation.mutate(payload, {
      onSuccess: job => this.progress.follow(job),
      onError: error => this.failed(error),
    });
  }

  protected cloneEnvironment(request: CloneRequest): void {
    this.adding.set(false);
    this.cloning.mutate(request, {
      onSuccess: job => this.progress.follow(job),
      onError: error => this.failed(error),
    });
  }

  /** Copies production into a temporary development environment and opens it. */
  protected copyProduction(): void {
    const production = this.production();
    if (!production) {
      return;
    }
    this.cloning.mutate({ envId: production.id, temporary: true, new_branch: false, neutralize: true, backup_id: '' }, {
      onSuccess: job => {
        this.progress.follow(job);
        if (job.environment_id) {
          this.select(job.environment_id);
        }
      },
      onError: error => this.failed(error),
    });
  }

  private remember(place: { env?: string; tab?: EnvTabId }): void {
    void this.router.navigate([], { queryParams: place, queryParamsHandling: 'merge', replaceUrl: true });
  }

  private failed(error: Error): void {
    this.failureToast.show('projects:provisionFailed', error);
  }
}
