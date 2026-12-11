import { Component, computed, inject, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight, lucideRotateCcw } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ProjectPermissions, Projects } from '@features/projects';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Skeleton } from '@shared/ui/skeleton';
import { StatusDot } from '@shared/ui/status-dot';
import { Backups } from '../data/backups';
import { DEPLOYMENT_TONES, STATUS_TONES } from '../domain/constants';
import { DeploymentFacts } from '../domain/deployment-facts';
import type { Deployment } from '../domain/deployment.model';
import type { Environment } from '../domain/environment.model';
import { EnvDateTimePipe } from '../ui/env-date-time-pipe';
import { ShortShaPipe } from '../ui/short-sha-pipe';
import { DeploymentCommits } from './deployment-commits';
import { RollbackDialog } from './rollback-dialog';

/** Open while `deployment` is set. */
@Component({
  selector: 'ds-deployment-detail-dialog',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle,
    Skeleton, StatusDot, EnvDateTimePipe, ShortShaPipe, DeploymentCommits, RollbackDialog,
  ],
  viewProviders: [provideIcons({ lucideArrowUpRight, lucideRotateCcw })],
  template: `
    <ds-dialog [open]="deployment() !== null" (closed)="closed.emit()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-xl">
        @if (deployment(); as deployment) {
          <div dsDialogHeader>
            <h2 dsDialogTitle class="flex items-center justify-between gap-3 pr-6">
              {{ 'deployments:detail.title' | translate: { revision: deployment.revision } }}
              <ds-status-dot
                class="text-sm font-normal"
                [tone]="deploymentTones[deployment.status]"
                [label]="'deployments:statuses.' + deployment.status | translate"
              />
            </h2>
            <p class="text-sm text-muted-foreground">{{ subtitle() }}</p>
          </div>
          <div dsDialogBody class="space-y-5 text-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-xs text-muted-foreground">
                {{ (deployment.commit_before | shortSha) || '—' }} → {{ (deployment.commit_after | shortSha) || '—' }}
              </span>
              @if (compareUrl(); as compare) {
                <a [href]="compare" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1 text-brand-teal hover:underline">
                  {{ 'deployments:detail.compare' | translate }}<ng-icon name="lucideArrowUpRight" size="0.875rem" />
                </a>
              }
            </div>
            <ds-deployment-commits [deployment]="deployment" [envId]="env().id" [projectId]="projectId()" [repo]="repository()" />
            <div class="flex items-center justify-between gap-3 border-t border-border pt-4 dark:border-zinc-700">
              <span class="text-muted-foreground">{{ 'deployments:detail.backup' | translate }}</span>
              @if (backups.isLoading()) {
                <ds-skeleton class="h-4 w-32" />
              } @else if (backup(); as backup) {
                <ds-status-dot [tone]="backupTones[backup.status]" [label]="backup.created_at | envDateTime: env().config.timezone" />
              } @else {
                <span class="text-muted-foreground">—</span>
              }
            </div>
          </div>
          @if (mayRollBack() && deployment.status === 'success' && deployment.commit_before !== null) {
            <div dsDialogFooter>
              <button dsButton variant="outline" type="button" (click)="rollBack(deployment)">
                <ng-icon name="lucideRotateCcw" size="0.875rem" />
                {{ 'deployments:detail.rollback' | translate }}
              </button>
            </div>
          }
        }
      </ds-dialog-content>
    </ds-dialog>
    <ds-rollback-dialog [deployment]="rolling()" [env]="env()" [projectId]="projectId()" (closed)="rolling.set(null)" />
  `,
  host: { class: 'contents' },
})
export class DeploymentDetailDialog {
  private readonly dates = inject(DateFormats);

  readonly deployment = input.required<Deployment | null>();
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();
  readonly closed = output();

  protected readonly deploymentTones = DEPLOYMENT_TONES;
  protected readonly backupTones = STATUS_TONES;
  protected readonly rolling = signal<Deployment | null>(null);
  private readonly project = inject(Projects).byId(this.projectId);
  protected readonly repository = computed(() => {
    const project = this.project();
    return project?.has_repository ? project.repo_full_name : null;
  });
  protected readonly mayRollBack = inject(ProjectPermissions).can('deployment:rollback', this.projectId);
  protected readonly backups = inject(Backups).list(this.projectId, () => this.env().id);
  protected readonly backup = computed(() =>
    this.backups.data()?.backups.find(candidate => candidate.id === this.deployment()?.backup_id) ?? null);
  protected readonly compareUrl = computed(() => {
    const deployment = this.deployment();
    return deployment ? DeploymentFacts.compareUrl(this.repository(), deployment.commit_before, deployment.commit_after) : null;
  });
  protected readonly subtitle = computed(() => {
    const deployment = this.deployment();
    if (!deployment) {
      return '';
    }
    const when = this.dates.inTimeZone(deployment.created_at, this.env().config.timezone);
    return [deployment.branch, when, DeploymentFacts.author(deployment.commit)].filter(Boolean).join(' · ');
  });

  protected rollBack(deployment: Deployment): void {
    this.rolling.set(deployment);
    this.closed.emit();
  }
}
