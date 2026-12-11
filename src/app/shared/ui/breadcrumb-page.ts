import { Directive } from '@angular/core';

@Directive({
  selector: 'span[dsBreadcrumbPage]',
  host: {
    role: 'link',
    'aria-disabled': 'true',
    'aria-current': 'page',
    class: 'font-medium text-foreground',
  },
})
export class BreadcrumbPage {}
