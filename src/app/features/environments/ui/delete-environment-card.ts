import { Component, booleanAttribute, computed, input, model, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { RichText } from '@shared/ui/rich-text';

@Component({
  selector: 'ds-delete-environment-card',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody,
    DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, RichText,
  ],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <div class="card border-red-600/20">
      <div class="card-header border-red-600/20">
        <h3 class="card-title flex items-center gap-2 text-red-700 dark:text-red-400">
          <ng-icon name="lucideTriangleAlert" size="1.25rem" />
          {{ 'environments:settings.dangerZone' | translate }}
        </h3>
      </div>
      <div class="card-content">
        <p class="text-sm text-neutral-600 dark:text-neutral-400">{{ 'environments:settings.deleteDesc' | translate }}</p>
      </div>
      <div class="card-footer bg-red-50/50 dark:bg-red-950/30">
        <button dsButton variant="destructive" type="button" (click)="confirming.set(true)">{{ 'environments:settings.deleteEnv' | translate }}</button>
      </div>
    </div>

    <ds-dialog [(open)]="confirming">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'environments:settings.deleteDialog.title' | translate }}</h2>
        </div>
        <div dsDialogBody>
          <p dsDialogDescription dsRichText="environments:settings.deleteDialog.description" [values]="nameValues()"></p>
        </div>
        <div dsDialogFooter>
          <button dsButton variant="destructive" type="button" [loading]="deleting()" (click)="confirmed.emit()">
            {{ 'environments:settings.deleteEnv' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
  host: { class: 'block' },
})
export class DeleteEnvironmentCard {
  readonly name = input.required<string>();
  readonly deleting = input(false, { transform: booleanAttribute });
  /** The page closes it once the deletion started. */
  readonly confirming = model(false);
  readonly confirmed = output();

  protected readonly nameValues = computed(() => ({ name: this.name() }));
}
