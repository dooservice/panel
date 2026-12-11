import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';

@Component({
  selector: 'li[dsBreadcrumbSeparator]',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideChevronRight })],
  template: '<ng-icon name="lucideChevronRight" size="0.875rem" />',
  host: { role: 'presentation', 'aria-hidden': 'true' },
})
export class BreadcrumbSeparator {}
