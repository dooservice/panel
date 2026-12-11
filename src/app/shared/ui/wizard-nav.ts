import { Component, booleanAttribute, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft } from '@ng-icons/lucide';
import { Button } from './button';

@Component({
  selector: 'ds-wizard-nav',
  imports: [Button, NgIcon],
  viewProviders: [provideIcons({ lucideArrowLeft })],
  template: `
    @if (canBack()) {
      <button dsButton type="button" variant="outline" (click)="back.emit()">
        <ng-icon name="lucideArrowLeft" size="1rem" />
        {{ backLabel() }}
      </button>
    } @else {
      <span></span>
    }
    <button dsButton type="button" [disabled]="nextDisabled()" [loading]="loading()" (click)="next.emit()">
      {{ nextLabel() }}
    </button>
  `,
  host: { class: 'flex items-center justify-between pt-2' },
})
export class WizardNav {
  readonly backLabel = input.required<string>();
  readonly nextLabel = input.required<string>();
  readonly canBack = input(true, { transform: booleanAttribute });
  readonly nextDisabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly back = output();
  readonly next = output();
}
