import { Directive } from '@angular/core';

@Directive({
  selector: '[dsDropdownMenuLabel]',
  host: { class: 'px-2 py-1.5 text-sm font-semibold' },
})
export class DropdownMenuLabel {}
