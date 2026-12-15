import { Component, booleanAttribute, computed, input, model, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { DangerCard } from '@shared/ui/danger-card';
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
    BrnDialogContent, TranslatePipe, Button, DangerCard, Dialog, DialogBody,
    DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, RichText,
  ],
  template: `
    <ds-danger-card
      [title]="'environments:settings.dangerZone' | translate"
      [description]="'environments:settings.deleteDesc' | translate"
      [action]="'environments:settings.deleteEnv' | translate"
      (asked)="confirming.set(true)"
    />

    <ds-dialog [(open)]="confirming">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'environments:settings.deleteDialog.title' | translate }}</h2>
        </div>
        <div dsDialogBody>
          <p dsDialogDescription dsRichText="environments:settings.deleteDialog.description" [values]="nameValues()"></p>
        </div>
        <div dsDialogFooter class="gap-2">
          <button dsButton variant="outline" type="button" (click)="confirming.set(false)">{{ 'common:cancel' | translate }}</button>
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
