import { Directive } from '@angular/core';

@Directive({
  selector: '[dsDialogFooter]',
  host: { class: 'flex flex-col-reverse sm:flex-row sm:space-x-2 px-6 pt-4 border-t' },
})
export class DialogFooter {}
