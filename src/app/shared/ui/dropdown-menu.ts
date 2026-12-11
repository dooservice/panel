import { CdkMenu } from '@angular/cdk/menu';
import { Component } from '@angular/core';

@Component({
  selector: 'ds-dropdown-menu',
  hostDirectives: [CdkMenu],
  template: '<ng-content />',
  host: {
    class: 'block z-50 min-w-[8rem] overflow-hidden rounded-sm border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95',
  },
})
export class DropdownMenu {}
