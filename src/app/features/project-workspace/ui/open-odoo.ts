import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGlobe } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-open-odoo',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideGlobe })],
  template: `
    @if (domain()) {
      <a
        [href]="'https://' + domain()"
        target="_blank"
        rel="noreferrer"
        [title]="domain()"
        class="inline-flex h-8 flex-none items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium border-border text-foreground transition-colors hover:border-zinc-300 hover:text-brand-teal dark:hover:border-zinc-600"
      >
        <ng-icon name="lucideGlobe" size="0.875rem" />{{ 'projects:card.open' | translate }}
      </a>
    } @else {
      <span
        [title]="'projects:list.noProduction' | translate"
        class="inline-flex h-8 flex-none items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium border-dashed border-border text-muted-foreground"
      >
        <ng-icon name="lucideGlobe" size="0.875rem" />{{ 'projects:card.open' | translate }}
      </span>
    }
  `,
})
export class OpenOdoo {
  readonly domain = input.required<string>();
}
