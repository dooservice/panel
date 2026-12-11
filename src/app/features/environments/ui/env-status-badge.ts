import { Component, computed, input } from '@angular/core';
import type { Api } from '@core/http/api-schemas';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { RUNTIME_TONES } from '../domain/constants';

@Component({
  selector: 'ds-env-status-badge',
  imports: [TranslatePipe],
  template: `
    <span class="h-1.5 w-1.5 rounded-full" [class]="tone().dot"></span>
    {{ 'environments:runtime.' + state() | translate }}
  `,
  host: { '[class]': 'classes()' },
})
export class EnvStatusBadge {
  readonly state = input.required<Api<'EnvironmentState'>>();

  protected readonly tone = computed(() => RUNTIME_TONES[this.state()]);
  protected readonly classes = computed(() =>
    `inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium ${this.tone().text} ${this.tone().box}`,
  );
}
