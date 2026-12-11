import { Component, input, model, output, signal } from '@angular/core';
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
import { TypeToConfirm } from '@shared/ui/type-to-confirm';

@Component({
  selector: 'ds-rebuild-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
    TypeToConfirm,
  ],
  template: `
    <ds-dialog [(open)]="open" (openChange)="typed.set(false)">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'environments:overview.rebuildDialog.title' | translate }}</h2>
        </div>
        <div dsDialogBody>
          <p dsDialogDescription>{{ 'environments:overview.rebuildDialog.description' | translate }}</p>
          @if (production()) {
            <ds-type-to-confirm [name]="name()" (confirmedChange)="typed.set($event)" />
          }
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" (click)="open.set(false)">{{ 'common:cancel' | translate }}</button>
          <button
            dsButton
            type="button"
            class="bg-red-600 hover:bg-red-700 text-white border-transparent"
            [disabled]="production() && !typed()"
            (click)="confirmed.emit()"
          >
            {{ 'environments:overview.rebuildDialog.confirm' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class RebuildDialog {
  readonly open = model(false);
  readonly name = input.required<string>();
  readonly production = input.required<boolean>();
  readonly confirmed = output();

  protected readonly typed = signal(false);
}
