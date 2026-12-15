import { Component, booleanAttribute, input, model, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from './button';
import { Dialog } from './dialog';
import { DialogBody } from './dialog-body';
import { DialogContent } from './dialog-content';
import { DialogDescription } from './dialog-description';
import { DialogFooter } from './dialog-footer';
import { DialogHeader } from './dialog-header';
import { DialogTitle } from './dialog-title';

/** Asks before something that cannot be undone. The page closes it once the action started. */
@Component({
  selector: 'ds-confirm-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle,
  ],
  template: `
    <ds-dialog [(open)]="open">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ title() }}</h2>
        </div>
        <div dsDialogBody>
          <p dsDialogDescription class="leading-relaxed">{{ description() }}</p>
        </div>
        <div dsDialogFooter class="gap-2">
          <button dsButton variant="outline" type="button" (click)="open.set(false)">{{ 'common:cancel' | translate }}</button>
          <button dsButton variant="destructive" type="button" [loading]="busy()" (click)="confirmed.emit()">{{ action() }}</button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
  host: { class: 'contents' },
})
export class ConfirmDialog {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly action = input.required<string>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly confirmed = output();
}
