import { Component, computed, inject, input, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { RichText } from '@shared/ui/rich-text';
import { Deployments } from '../data/deployments';
import { DeploymentFacts } from '../domain/deployment-facts';
import type { Deployment } from '../domain/deployment.model';
import type { Environment } from '../domain/environment.model';

/** Open while `deployment` is set. */
@Component({
  selector: 'ds-rollback-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, RichText,
  ],
  template: `
    <ds-dialog [open]="deployment() !== null" (closed)="closed.emit()">
      <ds-dialog-content *brnDialogContent>
        @if (deployment(); as deployment) {
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ 'deployments:rollbackDialog.title' | translate }}</h2>
            <p dsDialogDescription dsRichText="deployments:rollbackDialog.description" [values]="values()"></p>
          </div>
          <div dsDialogFooter>
            <button dsButton variant="destructive" type="button" [loading]="rollback.isPending()" (click)="confirm(deployment)">
              {{ 'deployments:rollbackDialog.confirm' | translate }}
            </button>
          </div>
        }
      </ds-dialog-content>
    </ds-dialog>
  `,
  host: { class: 'contents' },
})
export class RollbackDialog {
  private readonly translations = inject(Translations);
  private readonly failureToast = inject(FailureToast);

  readonly deployment = input.required<Deployment | null>();
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();
  readonly closed = output();

  protected readonly rollback = inject(Deployments).rollback(this.projectId);
  protected readonly values = computed(() => ({
    name: this.env().name,
    revision: this.deployment()?.revision ?? '',
    commit: DeploymentFacts.shortSha(this.deployment()?.commit_before ?? null) || '—',
  }));

  protected confirm(deployment: Deployment): void {
    this.rollback.mutate({ envId: this.env().id, revision: deployment.revision }, {
      onSuccess: () => {
        this.closed.emit();
        toast(this.translations.translate('deployments:rollbackDialog.started'));
      },
      onError: error => this.failureToast.show('deployments:rollbackDialog.failed', error),
    });
  }
}
