import { Component, computed, input } from '@angular/core';
import { MeterTone } from '@shared/ui/meter-tone';
import { ServerSection } from './server-section';
import { Sparkline } from './sparkline';

@Component({
  selector: 'ds-telemetry-meter',
  imports: [ServerSection, Sparkline],
  template: `
    <ds-server-section [title]="title()">
      <div class="grid gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-2xl font-semibold tabular-nums">{{ percent() === null ? '—' : rounded() + '%' }}</span>
          <span class="text-xs text-muted-foreground">{{ detail() }}</span>
        </div>
        <div class="h-2 overflow-hidden rounded-full bg-muted">
          <div class="h-full rounded-full" [class]="tone()" [style.width.%]="width()"></div>
        </div>
        <ds-sparkline [points]="history()" />
      </div>
    </ds-server-section>
  `,
})
export class TelemetryMeter {
  readonly title = input.required<string>();
  readonly percent = input.required<number | null>();
  readonly detail = input.required<string>();
  readonly history = input.required<(number | null)[]>();

  protected readonly rounded = computed(() => Math.round(this.percent() ?? 0));
  protected readonly width = computed(() => Math.min(this.rounded(), 100));
  protected readonly tone = computed(() => MeterTone.of(this.rounded()));
}
