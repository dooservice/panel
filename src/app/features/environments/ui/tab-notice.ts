import { Component } from '@angular/core';

@Component({
  selector: 'ds-tab-notice',
  template: '<ng-content />',
  host: { class: 'flex items-center justify-center py-16 text-sm text-muted-foreground' },
})
export class TabNotice {}
