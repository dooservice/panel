import { Component, input, model } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { Dialog } from '@shared/ui/dialog';
import { DialogContent } from '@shared/ui/dialog-content';
import type { CloudName } from '../domain/cloud.model';
import { CreateServerFlow } from './create-server-flow';

/** Each opening starts over, on `cloud` when one is given. */
@Component({
  selector: 'ds-create-server-dialog',
  imports: [BrnDialogContent, Dialog, DialogContent, CreateServerFlow],
  template: `
    <ds-dialog [(open)]="open">
      <ds-dialog-content *brnDialogContent class="sm:max-w-xl">
        <ds-create-server-flow [chosen]="cloud()" (done)="open.set(false)" />
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class CreateServerDialog {
  readonly open = model(false);
  readonly cloud = input<CloudName | null>(null);
}
