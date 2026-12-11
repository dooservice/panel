import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTimer } from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';
import { HOUR_MS } from '../domain/constants';

@Component({
  selector: 'ds-temporary-mark',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideTimer })],
  template: '<ng-icon name="lucideTimer" size="0.75rem" />{{ hours() }} h',
  host: {
    class: 'inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-50 px-1.5 text-[10.5px] font-medium text-amber-700 '
      + 'dark:bg-amber-900/20 dark:text-amber-400',
    '[title]': 'hint()',
  },
})
export class TemporaryMark {
  private readonly translations = inject(Translations);

  readonly until = input.required<string>();

  protected readonly hours = computed(() => Math.max(1, Math.ceil((new Date(this.until()).getTime() - Date.now()) / HOUR_MS)));
  protected readonly hint = computed(() => this.translations.translate('environments:sidebar.temporary', { hours: this.hours() }));
}
