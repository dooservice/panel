import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCopy, lucidePlay, lucideRotateCcw, lucideSquare } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ProjectPermissions, Projects } from '@features/projects';
import { Button } from '@shared/ui/button';
import { Environments } from '../data/environments';
import { ProvisionProgress } from '../data/provision-progress';
import type { Environment, JobDispatched } from '../domain/environment.model';
import { EnvChips } from '../ui/env-chips';
import { EnvDateTimePipe } from '../ui/env-date-time-pipe';
import { EnvFact } from '../ui/env-fact';
import { ProvisionProgressModal } from '../ui/provision-progress-modal';
import { RebuildDialog } from '../ui/rebuild-dialog';
import { CloneDialog } from './clone-dialog';
import { EnvFacts } from './env-facts';
import { OpenInstanceButton } from './open-instance-button';
import { ServerFreshness } from './server-freshness';

@Component({
  selector: 'ds-env-overview-tab',
  imports: [
    NgIcon, TranslatePipe, Button, EnvChips, EnvDateTimePipe, EnvFact,
    ProvisionProgressModal, RebuildDialog, CloneDialog, EnvFacts, OpenInstanceButton, ServerFreshness,
  ],
  viewProviders: [provideIcons({ lucideCopy, lucidePlay, lucideRotateCcw, lucideSquare })],
  template: `
    <div class="card">
      <div class="card-header">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="card-title">{{ env().name }}</h3>
            <ds-env-chips [env]="env()"><ds-server-freshness [projectId]="projectId()" /></ds-env-chips>
          </div>
          @if (url() && running()) {
            <ds-open-instance-button [projectId]="projectId()" [envId]="env().id" [url]="url()" />
          }
        </div>
      </div>
      <div class="card-content">
        <dl class="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <ds-env-facts [env]="env()" [projectId]="projectId()" />
          <ds-env-fact [label]="'environments:overview.created' | translate">
            {{ env().created_at | envDateTime: env().config.timezone }}
          </ds-env-fact>
          <ds-env-fact [label]="'environments:overview.updated' | translate">
            {{ env().updated_at | envDateTime: env().config.timezone }}
          </ds-env-fact>
        </dl>
      </div>
      <div class="card-footer flex flex-col gap-3 border-t border-border dark:border-zinc-700 pt-4">
        <div class="flex w-full flex-wrap gap-2">
          @if (stopped() && canOperate()) {
            <button
              dsButton
              variant="outline"
              type="button"
              class="border-brand-teal/30 text-brand-teal hover:bg-brand-teal-light"
              [loading]="starting.isPending()"
              (click)="start()"
            >
              <ng-icon name="lucidePlay" size="0.875rem" />{{ 'environments:overview.start' | translate }}
            </button>
          }
          @if (running() && canOperate()) {
            <button
              dsButton
              variant="outline"
              type="button"
              class="border-red-400/20 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
              [loading]="stopping.isPending()"
              (click)="stop()"
            >
              <ng-icon name="lucideSquare" size="0.875rem" />{{ 'environments:overview.stop' | translate }}
            </button>
          }
          @if (canCreate()) {
            <button
              dsButton
              variant="outline"
              type="button"
              class="border-brand-orange/20 text-brand-orange-dark hover:bg-brand-orange-light"
              (click)="cloning.set(true)"
            >
              <ng-icon name="lucideCopy" size="0.875rem" />{{ 'environments:overview.clone' | translate }}
            </button>
          }
          @if (canRebuild()) {
            <button
              dsButton
              variant="outline"
              type="button"
              class="border-border dark:border-zinc-700 text-muted-foreground dark:text-zinc-400 hover:bg-muted dark:hover:bg-zinc-800"
              [loading]="rebuilding.isPending()"
              [disabled]="env().runtime_state === 'provisioning'"
              (click)="confirmingRebuild.set(true)"
            >
              <ng-icon name="lucideRotateCcw" size="0.875rem" />{{ 'environments:overview.rebuild' | translate }}
            </button>
          }
        </div>
      </div>
    </div>

    <ds-rebuild-dialog [(open)]="confirmingRebuild" [name]="env().name" [production]="production()" (confirmed)="rebuild()" />
    <ds-clone-dialog [open]="cloning()" [env]="env()" [projectId]="projectId()" (closed)="cloning.set(false)" />
    <ds-provision-progress-modal [tracker]="operation" [mode]="operating()" />
  `,
  host: { class: 'block' },
})
export class EnvOverviewTab {
  private readonly translations = inject(Translations);
  private readonly environments = inject(Environments);
  private readonly permissions = inject(ProjectPermissions);

  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  protected readonly starting = this.environments.start(this.projectId);
  protected readonly stopping = this.environments.stop(this.projectId);
  protected readonly rebuilding = this.environments.rebuild(this.projectId);
  protected readonly operation = inject(ProvisionProgress).track(true);
  protected readonly operating = signal<'start' | 'stop' | 'rebuild'>('start');
  protected readonly cloning = signal(false);
  protected readonly confirmingRebuild = signal(false);

  private readonly project = inject(Projects).byId(this.projectId);
  protected readonly canOperate = this.permissions.can('environment:operate', this.projectId);
  protected readonly canCreate = this.permissions.can('environment:create', this.projectId);
  private readonly mayRebuild = this.permissions.canWhenUnlocked('environment:operate', this.projectId);
  protected readonly production = computed(() => this.env().mode === 'production');
  protected readonly canRebuild = computed(() => this.mayRebuild() && (!this.production() || this.project()?.role === 'admin'));
  protected readonly running = computed(() => this.env().runtime_state === 'running');
  protected readonly stopped = computed(() => this.env().runtime_state === 'stopped' || this.env().runtime_state === 'failed');
  protected readonly url = computed(() => (this.env().config.primary_domain ? `https://${this.env().config.primary_domain}` : ''));

  protected start(): void {
    this.starting.mutate(this.env().id, {
      onSuccess: result => this.follow('start', result),
      onError: error => toast.error(this.translations.translate('environments:overview.startFailed'), { description: error.message }),
    });
  }

  protected stop(): void {
    this.stopping.mutate(this.env().id, {
      onSuccess: result => this.follow('stop', result),
      onError: error => toast.error(this.translations.translate('environments:overview.stopFailed'), { description: error.message }),
    });
  }

  protected rebuild(): void {
    this.confirmingRebuild.set(false);
    this.rebuilding.mutate(this.env().id, {
      onSuccess: result => this.follow('rebuild', result),
      onError: error => toast.error(this.translations.translate('environments:overview.rebuildFailed'), { description: error.message }),
    });
  }

  private follow(mode: 'start' | 'stop' | 'rebuild', result: JobDispatched): void {
    this.operating.set(mode);
    this.operation.follow(result);
  }
}
