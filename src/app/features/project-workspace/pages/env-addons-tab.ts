import { Component, booleanAttribute, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePackage, lucidePlus } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import type { FailureText } from '@core/http/failure.model';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import type { Environment } from '@features/environments';
import { Projects } from '@features/projects';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { EmptyState } from '@shared/ui/empty-state';
import { LoadFailure } from '@shared/ui/load-failure';
import { ProjectDeployKeys } from '../data/project-deploy-keys';
import { Submodules } from '../data/submodules';
import type { AskedUpdate } from '../domain/submodule.model';
import { AddonsRepositoryHeader } from '../ui/addons-repository-header';
import { ProjectKeyMissing } from '../ui/project-key-missing';
import { UpdateConfirm } from '../ui/update-confirm';
import { AddSubmoduleDialog } from './add-submodule-dialog';
import { SubmoduleRow } from './submodule-row';

@Component({
  selector: 'ds-env-addons-tab',
  imports: [
    NgTemplateOutlet, NgIcon, TranslatePipe, Button, ContentSkeleton, EmptyState, LoadFailure, AddonsRepositoryHeader, ProjectKeyMissing, UpdateConfirm,
    AddSubmoduleDialog, SubmoduleRow,
  ],
  viewProviders: [provideIcons({ lucidePackage, lucidePlus })],
  templateUrl: './env-addons-tab.html',
})
export class EnvAddonsTab {
  private readonly translations = inject(Translations);
  private readonly submodules = inject(Submodules);
  private readonly deployKeys = inject(ProjectDeployKeys);

  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();
  readonly canManage = input(false, { transform: booleanAttribute });

  protected readonly environmentId = computed(() => this.env()?.id ?? '');
  protected readonly branch = computed(() => this.env()?.branch || '');
  protected readonly production = computed(() => this.env()?.mode === 'production');
  protected readonly project = inject(Projects).byId(this.projectId);
  protected readonly submoduleList = this.submodules.list(this.projectId, this.environmentId);
  private readonly activity = this.submodules.activity(this.projectId, this.environmentId);
  private readonly planning = this.submodules.planUpdates(this.projectId, this.environmentId);
  protected readonly applying = this.submodules.applyUpdates(this.projectId, this.environmentId);
  protected readonly deployKey = this.deployKeys.of(this.projectId);
  protected readonly keySetup = this.deployKeys.install(this.projectId);
  protected readonly keyResync = this.deployKeys.resync(this.projectId, this.environmentId);

  protected readonly adding = signal(false);
  private readonly running = signal('');
  protected readonly asked = signal<AskedUpdate | null>(null);

  protected readonly keyOn = computed(() => Boolean(this.deployKey.data()?.installed));
  protected readonly busy = computed(() => Boolean(this.running()) || Boolean(this.activity.data()?.job_id));
  /** What is being checked for updates: `all`, a submodule's id, or null. */
  protected readonly planningTarget = computed(() => (this.planning.isPending() ? this.planning.variables() ?? 'all' : null));

  constructor() {
    this.submodules.watchJob(this.running, failure => this.jobEnded(failure));
  }

  protected started(jobId: string, startedText = 'syncStarted'): void {
    this.running.set(jobId);
    void this.activity.refetch();
    toast(this.text(startedText));
  }

  protected ask(target: string): void {
    this.planning.mutate(target === 'all' ? undefined : target, {
      onSuccess: plan => {
        if (plan.changes.length === 0 && !plan.behind) {
          toast(this.text('upToDate'));
        } else {
          this.asked.set({ target, plan });
        }
      },
      onError: error => this.submodules.showFailure('planFailed', error),
    });
  }

  protected apply(): void {
    const target = this.asked()?.target;
    this.applying.mutate(target === 'all' ? undefined : target, {
      onSuccess: update => {
        this.asked.set(null);
        if (!update.job_id) {
          toast(this.text('upToDate'));
          return;
        }
        this.started(update.job_id, 'deployStarted');
      },
      onError: error => this.submodules.showFailure('updateFailed', error),
    });
  }

  protected resyncKeys(): void {
    this.keyResync.mutate(undefined, {
      onSuccess: done => {
        if (done.failed.length) {
          toast.error(this.text('resyncFailed'), { description: done.failed.join(', ') });
        } else if (done.renewed.length || done.pruned) {
          toast(this.text('resynced', { renewed: done.renewed.length, pruned: done.pruned }));
        } else {
          toast(this.text('resyncUpToDate', { count: done.checked }));
        }
      },
      onError: error => this.submodules.showFailure('resyncFailed', error),
    });
  }

  protected installProjectKey(): void {
    this.keySetup.mutate(undefined, { onError: error => this.submodules.showFailure('keyFailed', error) });
  }

  private jobEnded(failure: FailureText | null): void {
    this.running.set('');
    void this.activity.refetch();
    if (failure) {
      toast.error(this.text('syncFailed'), { description: failure.message });
    } else {
      toast(this.text('synced'));
    }
  }

  private text(key: string, values?: Record<string, number>): string {
    return this.translations.translate(`projects:submodules.${key}`, values);
  }
}
