import { Directive } from '@angular/core';

@Directive({
  selector: '[dsDialogHeader]',
  host: {
    class: 'flex flex-col justify-center space-y-1.5 text-center sm:text-left border-b border-border dark:border-zinc-700 px-6 pt-2 pb-6',
  },
})
export class DialogHeader {}
