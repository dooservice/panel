import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import type { EnvironmentLoad } from '../domain/environment.model';

@Component({
  selector: 'ds-env-load',
  imports: [TranslatePipe],
  template: `
    @if (load().container_status !== 'running') {
      <span class="text-red-600 dark:text-red-400">{{ containerStatus() }}</span>
    } @else {
      <span>
        {{ usage() }}
        @if (load().restarts > 0) {
          <span class="text-amber-700 dark:text-amber-400"> · {{ 'environments:overview.restarts' | translate: { count: load().restarts } }}</span>
        }
        @if (load().oom_killed) {
          <span class="text-red-600 dark:text-red-400"> · {{ 'environments:overview.outOfMemory' | translate }}</span>
        }
      </span>
    }
  `,
})
export class EnvLoad {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly load = input.required<EnvironmentLoad>();

  protected readonly containerStatus = computed(() => {
    const status = this.load().container_status;
    return this.translations.translate(`environments:overview.container.${status}`, { defaultValue: status });
  });
  protected readonly usage = computed(() => {
    const load = this.load();
    const used = this.sizes.bytes(load.memory_bytes);
    const memory = load.memory_limit_bytes
      ? this.translations.translate('environments:overview.memoryOf', { used, limit: this.sizes.bytes(load.memory_limit_bytes) })
      : used;
    return this.translations.translate('environments:overview.loadValue', { cpu: Math.round(load.cpu_percent), memory });
  });
}
