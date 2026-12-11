import { Component, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { EnvWizards } from '../data/env-wizards';
import { PROVISION_START } from '../domain/constants';
import type { CloneRequest, Environment, ProvisionEnvPayload } from '../domain/environment.model';
import type { DataSource } from '../domain/wizard.model';
import { EnvWizardDialog } from './env-wizard-dialog';

const PROVISION_SOURCES: DataSource[] = ['blank', 'current', 'backup'];

/** The caller sends the request and follows its job. */
@Component({
  selector: 'ds-provision-dialog',
  imports: [TranslatePipe, EnvWizardDialog],
  template: `
    <ds-env-wizard-dialog
      [open]="open()"
      [title]="'environments:provisionDialog.title' | translate"
      [wizard]="wizard"
      [source]="production()"
      [projectId]="projectId()"
      [sources]="sources"
      [usualSource]="'environments:provisionDialog.defaultBranch' | translate"
      [submitLabel]="'environments:provisionDialog.provisionBtn' | translate"
      (submitted)="submit()"
      (closed)="closed.emit()"
    />
  `,
})
export class ProvisionDialog {
  readonly open = input.required<boolean>();
  readonly projectId = input.required<string>();
  readonly production = input.required<Environment | null>();
  readonly closed = output();
  readonly submitted = output<ProvisionEnvPayload>();
  readonly cloned = output<CloneRequest>();

  protected readonly sources = PROVISION_SOURCES;
  protected readonly wizard = inject(EnvWizards).create(PROVISION_START, this.projectId);

  protected submit(): void {
    const { data, neutralize, adminEmail, adminPassword } = this.wizard.draft();
    const fields = this.wizard.withRepository() ? this.wizard.branch().fields : {};
    const production = this.production();
    if (data.source !== 'blank' && production) {
      this.cloned.emit({ envId: production.id, new_branch: false, ...fields, neutralize, backup_id: data.backupId });
      return;
    }
    this.submitted.emit({
      project_id: this.projectId(),
      request: {
        ...fields,
        neutralize,
        ...(adminEmail.trim() && { admin_email: adminEmail.trim() }),
        ...(adminPassword && { admin_password: adminPassword }),
      },
    });
  }
}
