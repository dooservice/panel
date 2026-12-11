import { Directive } from '@angular/core';

@Directive({
  selector: 'ol[dsBreadcrumbList]',
  host: { class: 'flex flex-nowrap items-center gap-1.5 text-sm text-muted-foreground font-medium' },
})
export class BreadcrumbList {}
