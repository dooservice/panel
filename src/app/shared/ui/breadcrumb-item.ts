import { Directive } from '@angular/core';

@Directive({
  selector: 'li[dsBreadcrumbItem]',
  host: { class: 'inline-flex items-center gap-1.5' },
})
export class BreadcrumbItem {}
