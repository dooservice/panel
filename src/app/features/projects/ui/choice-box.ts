import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import type { ChoiceState } from '../domain/project.model';

@Component({
  selector: 'ds-choice-box',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck })],
  template: `
    @if (state() === 'on') {
      <ng-icon name="lucideCheck" size="0.75rem" />
    } @else if (state() === 'partial') {
      <span class="h-0.5 w-2 rounded-full bg-white"></span>
    }
  `,
  host: {
    class: 'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
    '[class]': 'colors()',
  },
})
export class ChoiceBox {
  readonly state = input.required<ChoiceState>();

  protected readonly colors = computed(() =>
    this.state() === 'off' ? 'border-border' : 'border-brand-teal bg-brand-teal text-white',
  );
}
