import { Directive } from '@angular/core';
import { BrnDialogDescription } from '@spartan-ng/brain/dialog';

/** Also describes the dialog for screen readers. */
@Directive({
  selector: '[dsDialogDescription]',
  hostDirectives: [BrnDialogDescription],
  host: { class: 'text-sm text-neutral-700 dark:text-neutral-300' },
})
export class DialogDescription {}
