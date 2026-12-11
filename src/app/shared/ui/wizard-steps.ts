import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

export interface WizardStep {
  id: string;
  label: string;
}

/** A finished step can be clicked to go back to it. */
@Component({
  selector: 'ds-wizard-steps',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck })],
  template: `
    <ol class="flex items-center w-full">
      @for (step of steps(); track step.id; let index = $index, last = $last) {
        <li class="flex items-center" [class.flex-1]="!last">
          <button
            type="button"
            class="flex items-center gap-2 shrink-0"
            [class]="index < current() ? 'cursor-pointer group' : ''"
            [disabled]="index >= current()"
            (click)="stepClick.emit(index)"
          >
            @if (index < current()) {
              <span class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors shrink-0 bg-brand-teal text-white">
                <ng-icon name="lucideCheck" size="0.875rem" strokeWidth="2.5" />
              </span>
              <span class="hidden sm:block text-sm font-medium transition-colors text-muted-foreground group-hover:text-foreground">{{ step.label }}</span>
            } @else if (index === current()) {
              <span class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors shrink-0 bg-brand-teal-light text-brand-teal ring-1 ring-brand-teal/30">
                {{ index + 1 }}
              </span>
              <span class="hidden sm:block text-sm font-medium transition-colors text-foreground">{{ step.label }}</span>
            } @else {
              <span class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors shrink-0 bg-muted text-muted-foreground">
                {{ index + 1 }}
              </span>
              <span class="hidden sm:block text-sm font-medium transition-colors text-muted-foreground">{{ step.label }}</span>
            }
          </button>
          @if (!last) {
            <span class="mx-3 h-px flex-1 transition-colors" [class]="index < current() ? 'bg-brand-teal' : 'bg-border'"></span>
          }
        </li>
      }
    </ol>
  `,
  host: { class: 'block' },
})
export class WizardSteps {
  readonly steps = input.required<WizardStep[]>();
  readonly current = input.required<number>();
  readonly stepClick = output<number>();
}
