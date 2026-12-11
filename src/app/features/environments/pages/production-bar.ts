import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Spinner } from '@shared/ui/spinner';
import { Consoles } from '../data/consoles';
import { DayFormats } from '../domain/day-formats';

@Component({
  selector: 'ds-production-bar',
  imports: [NgIcon, TranslatePipe, Spinner],
  viewProviders: [provideIcons({ lucideCheck })],
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full border border-red-600/40 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-400"
    >
      <span class="h-1.5 w-1.5 rounded-full bg-red-600"></span>
      {{ 'environments:productionConsole.badge' | translate }}
    </span>
    @if (sessionId() && backup.data(); as copy) {
      @switch (copy.state) {
        @case ('backing_up') {
          <span class="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            <svg dsSpinner class="h-3.5 w-3.5"></svg>{{ 'environments:productionConsole.backingUp' | translate }}
          </span>
        }
        @case ('active') {
          @if (readyAt()) {
            <span class="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ng-icon name="lucideCheck" size="0.875rem" />{{ 'environments:productionConsole.backupReady' | translate: { time: readyAt() } }}
            </span>
          }
        }
        @case ('failed') {
          <span class="text-xs font-medium text-red-700 dark:text-red-400">{{ 'environments:productionConsole.backupFailed' | translate }}</span>
        }
      }
    }
  `,
  host: { class: 'contents' },
})
export class ProductionBar {
  private readonly translations = inject(Translations);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly sessionId = input.required<string | null>();

  protected readonly backup = inject(Consoles).backup(this.projectId, this.environmentId, this.sessionId);
  protected readonly readyAt = computed(() => {
    const readyAt = this.backup.data()?.ready_at;
    return readyAt ? DayFormats.time(readyAt, this.translations.language()) : '';
  });
}
