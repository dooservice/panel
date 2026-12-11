import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Directive, effect, inject, input } from '@angular/core';
import { DROPDOWN_MENU_POSITIONS } from './ui.constants';

@Directive({
  selector: '[dsDropdownMenuTrigger]',
  hostDirectives: [{ directive: CdkMenuTrigger, inputs: ['cdkMenuTriggerFor: dsDropdownMenuTrigger'] }],
})
export class DropdownMenuTrigger {
  private readonly trigger = inject(CdkMenuTrigger);

  readonly align = input<'start' | 'center' | 'end'>('center');

  constructor() {
    effect(() => {
      this.trigger.menuPosition = DROPDOWN_MENU_POSITIONS[this.align()];
    });
  }
}
