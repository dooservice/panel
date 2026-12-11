import { Component, computed, inject, input, output } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { EnvWizards } from '../data/env-wizards';
import { Environments } from '../data/environments';
import { ProvisionProgress } from '../data/provision-progress';
import { CLONE_START } from '../domain/constants';
import type { Environment } from '../domain/environment.model';
import type { DataSource } from '../domain/wizard.model';
import { ProvisionProgressModal } from '../ui/provision-progress-modal';
import { EnvWizardDialog } from './env-wizard-dialog';

const CLONE_SOURCES: DataSource[] = ['current', 'backup'];

@Component({
  selector: 'ds-clone-dialog',
  imports: [TranslatePipe, ProvisionProgressModal, EnvWizardDialog],
  template: `
    <ds-env-wizard-dialog
      [open]="open()"
      [title]="'environments:clone.titleOf' | translate: nameValues()"
      descriptionKey="environments:clone.description"
      [descriptionValues]="nameValues()"
      [wizard]="wizard"
      [source]="env()"
      [projectId]="projectId()"
      [sources]="sources"
      [usualSource]="'environments:clone.sourceBranch' | translate: nameValues()"
      [submitLabel]="'environments:clone.cloneBtn' | translate"
      [submitting]="cloning.isPending()"
      (submitted)="submit()"
      (closed)="closed.emit()"
    />
    <ds-provision-progress-modal [tracker]="progress" mode="clone" />
  `,
})
export class CloneDialog {
  private readonly translations = inject(Translations);

  readonly open = input.required<boolean>();
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();
  readonly closed = output();

  protected readonly sources = CLONE_SOURCES;
  protected readonly cloning = inject(Environments).clone(this.projectId);
  protected readonly progress = inject(ProvisionProgress).track(true);
  protected readonly wizard = inject(EnvWizards).create(CLONE_START, this.projectId);
  protected readonly nameValues = computed(() => ({ name: this.env().name }));

  protected submit(): void {
    const { data, neutralize } = this.wizard.draft();
    const fields = this.wizard.withRepository() ? this.wizard.branch().fields : { new_branch: false };
    this.cloning.mutate({ envId: this.env().id, ...fields, neutralize, backup_id: data.backupId }, {
      onSuccess: job => {
        this.closed.emit();
        this.progress.follow(job);
      },
      onError: error => toast.error(this.translations.translate('environments:clone.failed'), { description: error.message }),
    });
  }
}
