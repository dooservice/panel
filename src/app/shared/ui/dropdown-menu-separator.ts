import { Directive } from '@angular/core';

@Directive({
  selector: '[dsDropdownMenuSeparator]',
  host: { role: 'separator', class: '-mx-1 my-1 h-px bg-muted' },
})
export class DropdownMenuSeparator {}
