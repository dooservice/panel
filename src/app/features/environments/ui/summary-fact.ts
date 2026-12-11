import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';

@Component({
  selector: 'ds-summary-fact',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideInfo })],
  template: `
    <p class="flex items-center gap-1 text-xs font-medium text-muted-foreground">
      {{ label() }}
      @if (hint()) {
        <span class="cursor-help" [title]="hint()"><ng-icon name="lucideInfo" size="0.75rem" /></span>
      }
    </p>
    <ng-content />
  `,
  host: { class: 'block space-y-1.5 bg-card px-4 py-3 text-sm' },
})
export class SummaryFact {
  readonly label = input.required<string>();
  readonly hint = input('');
}
