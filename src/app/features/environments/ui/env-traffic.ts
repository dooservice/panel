import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { SLOW_P95_MS } from '../domain/constants';
import type { EnvironmentLoad } from '../domain/environment.model';

@Component({
  selector: 'ds-env-traffic',
  imports: [TranslatePipe],
  template: `
    {{ requests() }}
    @if (load().p95_ms > 0) {
      <span [class]="load().p95_ms >= slow ? 'text-amber-700 dark:text-amber-400' : ''"> · {{ p95() }}</span>
    }
    @if (load().server_errors > 0) {
      <span class="text-red-600 dark:text-red-400"> · {{ 'environments:overview.serverErrors' | translate: { count: load().server_errors } }}</span>
    }
  `,
})
export class EnvTraffic {
  private readonly translations = inject(Translations);

  readonly load = input.required<EnvironmentLoad>();

  protected readonly slow = SLOW_P95_MS;
  protected readonly requests = computed(() => {
    const { requests } = this.load();
    return this.translations.translate('environments:overview.requests', {
      count: requests, formatted: requests.toLocaleString(this.translations.language()),
    });
  });
  protected readonly p95 = computed(() =>
    this.translations.translate('environments:overview.p95', { ms: this.load().p95_ms.toLocaleString(this.translations.language()) }));
}
