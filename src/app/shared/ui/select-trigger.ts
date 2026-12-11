import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerChevronDown } from '@ng-icons/tabler-icons';
import { BrnSelectTrigger } from '@spartan-ng/brain/select';

@Component({
  selector: 'button[dsSelectTrigger]',
  imports: [NgIcon],
  hostDirectives: [BrnSelectTrigger],
  viewProviders: [provideIcons({ tablerChevronDown })],
  template: `
    <ng-content />
    <ng-icon name="tablerChevronDown" size="1rem" class="opacity-50" />
  `,
  host: { class: 'select-trigger' },
})
export class SelectTrigger {}
