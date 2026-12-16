import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBot } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Proposals } from '../data/proposals';

@Component({
  selector: 'ds-proposals-banner',
  imports: [RouterLink, NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideBot })],
  template: `
    @if (first(); as proposal) {
      <div class="border-b bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900">
        <div class="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-sm lg:px-24">
          <p class="flex items-center gap-2">
            <ng-icon name="lucideBot" size="1rem" class="shrink-0" />
            {{ headline() }}
            @if (more() > 0) {
              <span class="text-xs opacity-75">{{ 'ai:proposal.more' | translate: { count: more() } }}</span>
            }
          </p>
          <a [routerLink]="['/mcp/proposals', proposal.id]" class="shrink-0 rounded-sm bg-brand-orange px-3 py-1 text-xs font-medium text-white hover:opacity-90">
            {{ 'ai:proposal.review' | translate }}
          </a>
        </div>
      </div>
    }
  `,
})
export class ProposalsBanner {
  private readonly translations = inject(Translations);
  private readonly waiting = inject(Proposals).waiting();

  protected readonly first = computed(() => this.waiting.data()?.[0] ?? null);
  protected readonly more = computed(() => (this.waiting.data()?.length ?? 0) - 1);
  protected readonly headline = computed(() => {
    const proposal = this.first();
    if (proposal === null) {
      return '';
    }
    return this.translations.translate('ai:proposal.banner', {
      client: proposal.client_name,
      action: this.translations.translate(`ai:proposal.actions.${proposal.action}`, { workers: proposal.workers }),
      project: proposal.project_name,
    });
  });
}
