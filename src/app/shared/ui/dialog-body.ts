import { Directive } from '@angular/core';

/** The dialog's content area; its padding sits in the components layer, so a screen's `py-*` wins. */
@Directive({
  selector: '[dsDialogBody]',
  host: { class: 'dialog-body' },
})
export class DialogBody {}
