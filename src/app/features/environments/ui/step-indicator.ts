import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideLoaderCircle, lucideX } from '@ng-icons/lucide';

@Component({
  selector: 'ds-step-indicator',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck, lucideLoaderCircle, lucideX })],
  template: `
    @if (done()) {
      <span class="flex h-6 w-6 items-center justify-center rounded-full bg-brand-teal shrink-0">
        <ng-icon name="lucideCheck" size="0.875rem" strokeWidth="2.5" class="text-white" />
      </span>
    } @else if (failed()) {
      <span class="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 shrink-0">
        <ng-icon name="lucideX" size="0.875rem" strokeWidth="2.5" class="text-white" />
      </span>
    } @else if (active()) {
      <span class="flex h-6 w-6 items-center justify-center rounded-full bg-muted dark:bg-zinc-800 shrink-0">
        <ng-icon name="lucideLoaderCircle" size="0.875rem" class="text-muted-foreground dark:text-zinc-400 animate-spin" />
      </span>
    } @else {
      <span class="flex h-6 w-6 items-center justify-center rounded-full bg-muted dark:bg-zinc-800 shrink-0">
        <span class="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600"></span>
      </span>
    }
  `,
})
export class StepIndicator {
  readonly done = input.required<boolean>();
  readonly active = input.required<boolean>();
  readonly failed = input.required<boolean>();
}
