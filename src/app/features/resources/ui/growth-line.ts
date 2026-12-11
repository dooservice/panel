import { Component, computed, input } from '@angular/core';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { GrowthSeries } from '../domain/resources.model';
import { StorageGrowth } from '../domain/storage-growth';

@Component({
  selector: 'ds-growth-line',
  imports: [ByteSizePipe],
  template: `
    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
      <span class="h-2 w-2 shrink-0 rounded-full" aria-hidden="true" [style.background-color]="tone()"></span>
      <span class="min-w-0 flex-1 truncate font-medium text-foreground">{{ series().environment }}</span>
      <span class="tabular-nums text-muted-foreground">{{ latest() | byteSize }}</span>
      @if (growth() !== 0) {
        <span
          class="rounded px-1.5 py-0.5 tabular-nums"
          [class]="growth() > 0 ? 'bg-brand-orange-light text-brand-orange-dark' : 'bg-brand-teal-light text-brand-teal'"
        >{{ growth() > 0 ? '+' : '−' }}{{ change() | byteSize }}</span>
      }
    </div>
    <svg
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      class="mt-1.5 h-9 w-full"
      role="img"
      [attr.aria-label]="series().environment + ': ' + (latest() | byteSize)"
    >
      <polyline [attr.points]="area()" [attr.fill]="tone()" fill-opacity="0.12" stroke="none" />
      <polyline [attr.points]="line()" fill="none" stroke-width="1.5" vector-effect="non-scaling-stroke" [attr.stroke]="tone()" />
    </svg>
    <div class="mt-1 flex justify-between text-[10px] text-muted-foreground">
      <span>{{ series().points[0]?.day }}</span>
      <span>{{ series().points.at(-1)?.day }}</span>
    </div>
  `,
  host: { class: 'block' },
})
export class GrowthLine {
  private static readonly WIDTH = 100;
  private static readonly HEIGHT = 28;

  readonly series = input.required<GrowthSeries>();
  readonly peak = input.required<number>();
  readonly tone = input.required<string>();

  protected readonly latest = computed(() => StorageGrowth.latest(this.series()));
  protected readonly growth = computed(() => this.latest() - (this.series().points[0]?.bytes ?? 0));
  protected readonly change = computed(() => Math.abs(this.growth()));
  protected readonly line = computed(() => {
    const points = this.series().points;
    return points
      .map((point, index) => {
        const x = points.length === 1 ? 0 : (index / (points.length - 1)) * GrowthLine.WIDTH;
        const y = GrowthLine.HEIGHT - (point.bytes / this.peak()) * GrowthLine.HEIGHT;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  });
  protected readonly area = computed(() => `0,${GrowthLine.HEIGHT} ${this.line()} ${GrowthLine.WIDTH},${GrowthLine.HEIGHT}`);
}
