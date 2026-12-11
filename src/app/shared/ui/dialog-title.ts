import { Directive } from '@angular/core';
import { BrnDialogTitle } from '@spartan-ng/brain/dialog';

/** Also names the dialog for screen readers. */
@Directive({
  selector: '[dsDialogTitle]',
  hostDirectives: [BrnDialogTitle],
  host: { class: 'text-lg font-semibold leading-none tracking-tight' },
})
export class DialogTitle {}
