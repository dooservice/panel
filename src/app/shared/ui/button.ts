import { Component, booleanAttribute, computed, input } from '@angular/core';
import { Spinner } from './spinner';
import { BUTTON_VARIANTS } from './ui.constants';

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

/**
 * A button in one of the panel's styles. A projected `ng-icon` goes before the label and gives way
 * to a spinner while `loading`; an icon-only button hides the empty label, whose flex gap would
 * otherwise pad it off-centre.
 */
@Component({
  selector: 'button[dsButton]',
  imports: [Spinner],
  template: `
    @if (loading()) {
      <svg dsSpinner class="h-4 w-4 shrink-0" />
    } @else {
      <ng-content select="ng-icon" />
    }
    <span class="whitespace-nowrap empty:hidden"><ng-content /></span>
  `,
  host: {
    '[class]': 'variantClass()',
    '[disabled]': 'loading() || disabled()',
  },
})
export class Button {
  readonly variant = input<ButtonVariant>('default');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly variantClass = computed(() => BUTTON_VARIANTS[this.variant()]);
}
