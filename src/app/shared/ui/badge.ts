import { Component, computed, input } from '@angular/core';
import { BADGE_VARIANTS } from './ui.constants';

export type BadgeVariant = keyof typeof BADGE_VARIANTS;

@Component({
  selector: 'ds-badge',
  template: '<ng-content />',
  host: { '[class]': 'classes()' },
})
export class Badge {
  readonly variant = input<BadgeVariant>('default');

  protected readonly classes = computed(() =>
    `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE_VARIANTS[this.variant()]}`,
  );
}
