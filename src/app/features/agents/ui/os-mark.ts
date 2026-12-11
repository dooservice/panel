import { Component, computed, input } from '@angular/core';
import { PANES, TUX } from '../domain/constants';
import type { InstallSystem } from '../domain/enrollment.model';

@Component({
  selector: 'svg[dsOsMark]',
  template: '<svg:path [attr.d]="path()" />',
  host: { viewBox: '0 0 24 24', fill: 'currentColor', role: 'img', 'aria-hidden': 'true' },
})
export class OsMark {
  readonly dsOsMark = input.required<InstallSystem>();

  protected readonly path = computed(() => (this.dsOsMark() === 'linux' ? TUX : PANES));
}
