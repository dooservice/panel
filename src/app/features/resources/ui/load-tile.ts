import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { LoadTileView } from '../domain/resources.model';

@Component({
  selector: 'ds-load-tile',
  imports: [TranslatePipe],
  template: `
    <p class="text-xs text-muted-foreground">{{ tile().labelKey | translate }}</p>
    <p class="text-lg font-semibold tabular-nums" [class.text-brand-orange-dark]="tile().warning">{{ tile().value }}</p>
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" class="mt-1 h-8 w-full" aria-hidden="true">
      <polyline [attr.points]="area()" class="fill-brand-teal/10 stroke-none" />
      <polyline [attr.points]="line()" fill="none" stroke-width="1.5" vector-effect="non-scaling-stroke" class="stroke-brand-teal" />
    </svg>
  `,
  host: { class: 'block min-w-0 rounded-md border border-border p-3' },
})
export class LoadTile {
  private static readonly WIDTH = 100;
  private static readonly HEIGHT = 24;

  readonly tile = input.required<LoadTileView>();

  protected readonly line = computed(() => {
    const values = this.tile().values;
    const peak = Math.max(...values, 1);
    return values
      .map((value, index) => {
        const x = values.length === 1 ? 0 : (index / (values.length - 1)) * LoadTile.WIDTH;
        const y = LoadTile.HEIGHT - (value / peak) * LoadTile.HEIGHT;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  });
  protected readonly area = computed(() => `0,${LoadTile.HEIGHT} ${this.line()} ${LoadTile.WIDTH},${LoadTile.HEIGHT}`);
}
