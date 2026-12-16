import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight, lucideChevronRight } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Agents } from '@features/agents';
import { Projects } from '@features/projects';
import { Skeleton } from '@shared/ui/skeleton';
import { StatusDot } from '@shared/ui/status-dot';
import { Backups } from '../data/backups';
import { Deployments } from '../data/deployments';
import { ProjectServers } from '../data/project-servers';
import { DEPLOYMENT_TONES, STATUS_TONES } from '../domain/constants';
import type { Deployment } from '../domain/deployment.model';
import type { Environment } from '../domain/environment.model';
import { EnvFact } from '../ui/env-fact';
import { EnvLoad } from '../ui/env-load';
import { EnvTraffic } from '../ui/env-traffic';
import { DeploymentDetailDialog } from './deployment-detail-dialog';

@Component({
  selector: 'ds-env-facts',
  imports: [NgIcon, TranslatePipe, Skeleton, StatusDot, EnvFact, EnvLoad, EnvTraffic, DeploymentDetailDialog],
  viewProviders: [provideIcons({ lucideArrowUpRight, lucideChevronRight })],
  template: `
    <ds-env-fact [label]="'environments:overview.repository' | translate">
      @if (repo(); as repo) {
        <a [href]="branchUrl()" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1 text-brand-teal hover:underline">
          {{ repo }}@if (env().branch; as branch) { · {{ branch }}}<ng-icon name="lucideArrowUpRight" size="0.875rem" />
        </a>
      } @else {
        {{ 'environments:overview.noRepository' | translate }}
      }
    </ds-env-fact>
    <ds-env-fact [label]="'environments:overview.image' | translate">
      @if (servers.isPending()) {
        <ds-skeleton class="mt-1 h-4 w-52 max-w-full" />
      } @else if (image(); as image) {
        <span>
          {{ image.current }}
          @if (image.pending) {
            <span class="text-amber-700 dark:text-amber-400">
              → {{ (image.rejected ? 'environments:overview.imageRejected' : 'environments:overview.imageWaiting') | translate: { pinned: image.pinned } }}
            </span>
          } @else {
            ✓
          }
        </span>
      } @else {
        —
      }
    </ds-env-fact>
    <ds-env-fact [label]="'environments:overview.lastDeploy' | translate">
      @if (deployments.isPending()) {
        <ds-skeleton class="mt-1 h-4 w-52 max-w-full" />
      } @else if (lastDeployment(); as deployment) {
        <button
          type="button"
          class="inline-flex items-center gap-1 hover:text-foreground"
          (click)="viewing.set(deployment)"
          (mouseenter)="prefetch(deployment)"
          (focus)="prefetch(deployment)"
        >
          <ds-status-dot [tone]="deploymentTones[deployment.status]" [label]="deploymentLabel()" />
          <ng-icon name="lucideChevronRight" size="0.875rem" />
        </button>
      } @else {
        {{ 'environments:overview.none' | translate }}
      }
    </ds-env-fact>
    @if (env().load; as load) {
      <ds-env-fact [label]="'environments:overview.load' | translate"><ds-env-load [load]="load" /></ds-env-fact>
      @if (load.requests > 0) {
        <ds-env-fact [label]="'environments:overview.traffic' | translate"><ds-env-traffic [load]="load" /></ds-env-fact>
      }
    }
    <ds-env-fact [label]="'environments:overview.lastBackup' | translate">
      @if (backups.isPending()) {
        <ds-skeleton class="mt-1 h-4 w-52 max-w-full" />
      } @else if (lastBackup(); as backup) {
        <ds-status-dot [tone]="backupTones[backup.status]" [label]="backupLabel()" />
      } @else {
        {{ 'environments:overview.none' | translate }}
      }
    </ds-env-fact>
    <ds-deployment-detail-dialog
      [deployment]="viewing()"
      [env]="env()"
      [projectId]="projectId()"
      (closed)="viewing.set(null)"
    />
  `,
  host: { class: 'contents' },
})
export class EnvFacts {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);
  private readonly deploymentsData = inject(Deployments);

  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  private readonly envId = computed(() => this.env().id);
  private readonly project = inject(Projects).byId(this.projectId);
  protected readonly deployments = this.deploymentsData.list(this.projectId, this.envId);
  protected readonly backups = inject(Backups).list(this.projectId, this.envId);
  protected readonly servers = inject(Agents).list();
  protected readonly image = inject(ProjectServers).odooImage(this.projectId, this.envId, () => this.env().odoo_version);
  protected readonly prefetch = this.deploymentsData.prefetchCommits(this.projectId, this.envId);

  protected readonly deploymentTones = DEPLOYMENT_TONES;
  protected readonly backupTones = STATUS_TONES;
  protected readonly viewing = signal<Deployment | null>(null);
  protected readonly repo = computed(() => {
    const project = this.project();
    return project?.has_repository ? project.repo_full_name : null;
  });
  protected readonly branchUrl = computed(() => `https://github.com/${this.repo()}/tree/${this.env().branch}`);
  protected readonly lastDeployment = computed(() => this.deployments.data()?.deployments[0] ?? null);
  protected readonly lastBackup = computed(() => this.backups.data()?.backups[0] ?? null);
  protected readonly deploymentLabel = computed(() => {
    const deployment = this.lastDeployment();
    if (!deployment) {
      return '';
    }
    const status = this.translations.translate(`deployments:statuses.${deployment.status}`);
    return `#${deployment.revision} · ${this.dateTime(deployment.created_at)} · ${status}`;
  });
  protected readonly backupLabel = computed(() => {
    const backup = this.lastBackup();
    return backup ? `${this.dateTime(backup.created_at)} · ${this.translations.translate(`backups:statuses.${backup.status}`)}` : '';
  });

  private dateTime(when: string): string {
    return this.dates.inTimeZone(when, this.env().config.timezone);
  }
}
