import { Component, input } from '@angular/core';
import type { Api } from '@core/http/api-schemas';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-domain-status-badge',
  imports: [TranslatePipe],
  template: `
    @switch (status()) {
      @case ('verified') {
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-teal-light text-brand-teal dark:text-teal-300 border border-brand-teal/20">
          <span class="h-1.5 w-1.5 rounded-full bg-brand-teal dark:bg-teal-400"></span>{{ 'environments:domainStatus.verified' | translate }}
        </span>
      }
      @case ('failed') {
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
          <span class="h-1.5 w-1.5 rounded-full bg-red-500"></span>{{ 'environments:domainStatus.failed' | translate }}
        </span>
      }
      @default {
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">
          <span class="h-1.5 w-1.5 rounded-full bg-yellow-400"></span>{{ 'environments:domainStatus.pending' | translate }}
        </span>
      }
    }
  `,
})
export class DomainStatusBadge {
  readonly status = input.required<Api<'DomainState'>>();
}
