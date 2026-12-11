import { CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import { Directive, inject } from '@angular/core';

/** The menu closes once `triggered` emits. The CDK menu only moves focus by keyboard, so hovering moves it here. */
@Directive({
  selector: 'button[dsDropdownMenuItem]',
  hostDirectives: [{ directive: CdkMenuItem, outputs: ['cdkMenuItemTriggered: triggered'] }],
  host: {
    class: 'relative flex w-full cursor-pointer select-none items-center font-medium px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground',
    '(mouseenter)': 'menu?.setActiveMenuItem(item)',
  },
})
export class DropdownMenuItem {
  protected readonly menu = inject(CdkMenu, { optional: true });
  protected readonly item = inject(CdkMenuItem);
}
