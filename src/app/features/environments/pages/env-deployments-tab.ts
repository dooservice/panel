import { Component, computed, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideGitCommitHorizontal, lucideUnplug } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Projects } from '@features/projects';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { EmptyState } from '@shared/ui/empty-state';
import { LoadFailure } from '@shared/ui/load-failure';
import { Deployments } from '../data/deployments';
import { DayFormats } from '../domain/day-formats';
import type { Deployment, DeploymentDay } from '../domain/deployment.model';
import type { Environment } from '../domain/environment.model';
import { DeploymentCard } from '../ui/deployment-card';
import { DeploymentDetailDialog } from './deployment-detail-dialog';

@Component({
  selector: 'ds-env-deployments-tab',
  imports: [TranslatePipe, ContentSkeleton, LoadFailure, EmptyState, DeploymentCard, DeploymentDetailDialog],
  viewProviders: [provideIcons({ lucideGitCommitHorizontal, lucideUnplug })],
  template: `
    <div class="space-y-4">
      @if (!unavailable()) {
        <p class="text-sm text-muted-foreground">{{ 'deployments:count' | translate: { count: deployments().length } }}</p>
      }
      @if (list.isPending()) {
        <ds-content-skeleton />
      } @else if (list.isError()) {
        <ds-load-failure [error]="list.error()" (retry)="list.refetch()" />
      } @else if (unavailable()) {
        <ds-empty-state icon="lucideUnplug" [title]="'deployments:unavailable' | translate" />
      } @else if (deployments().length === 0) {
        <ds-empty-state icon="lucideGitCommitHorizontal" [title]="'deployments:noDeployments' | translate" />
      } @else {
        <div class="space-y-5">
          @for (day of days(); track day.label) {
            <section class="space-y-2">
              <h3 class="text-xs font-medium text-muted-foreground">{{ day.label }}</h3>
              @for (deployment of day.deployments; track deployment.id) {
                <ds-deployment-card
                  [deployment]="deployment"
                  [repo]="repo()"
                  (opened)="viewing.set(deployment)"
                  (approached)="prefetch(deployment)"
                />
              }
            </section>
          }
        </div>
      }
    </div>

    <ds-deployment-detail-dialog
      [deployment]="viewing()"
      [env]="env()"
      [projectId]="projectId()"
      (closed)="viewing.set(null)"
    />
  `,
  host: { class: 'block' },
})
export class EnvDeploymentsTab {
  private readonly translations = inject(Translations);
  private readonly deploymentsData = inject(Deployments);

  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  private readonly envId = computed(() => this.env().id);
  private readonly project = inject(Projects).byId(this.projectId);
  protected readonly list = this.deploymentsData.list(this.projectId, this.envId);
  protected readonly prefetch = this.deploymentsData.prefetchCommits(this.projectId, this.envId);
  protected readonly viewing = signal<Deployment | null>(null);

  protected readonly deployments = computed(() => this.list.data()?.deployments ?? []);
  protected readonly unavailable = computed(() => this.list.data()?.unavailable ?? false);
  protected readonly repo = computed(() => {
    const project = this.project();
    return project?.has_repository ? project.repo_full_name : null;
  });
  protected readonly days = computed(() => this.deployments().reduce<DeploymentDay[]>((days, deployment) => {
    const label = DayFormats.longDay(deployment.created_at, this.translations.language(), this.env().config.timezone);
    const last = days.at(-1);
    if (last?.label === label) {
      last.deployments.push(deployment);
    } else {
      days.push({ label, deployments: [deployment] });
    }
    return days;
  }, []));
}
