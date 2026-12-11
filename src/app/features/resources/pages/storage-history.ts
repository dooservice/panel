import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Spinner } from '@shared/ui/spinner';
import { ProjectUsage } from '../data/project-usage';
import { MINIMUM_DAYS, TONES } from '../domain/constants';
import { StorageGrowth } from '../domain/storage-growth';
import { GrowthLine } from '../ui/growth-line';

/** Hidden until there are enough days for a trend. */
@Component({
  selector: 'ds-storage-history',
  imports: [TranslatePipe, Spinner, GrowthLine],
  template: `
    <div class="card">
      @if (history.isPending()) {
        <div class="flex justify-center p-8">
          <svg dsSpinner class="h-5 w-5 text-muted-foreground" />
        </div>
      } @else if (days() < minimumDays) {
        <div class="p-5">
          <p class="text-sm font-medium text-foreground">{{ 'resources:history.title' | translate }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ 'resources:history.tooEarly' | translate }}</p>
        </div>
      } @else {
        <div class="p-5">
          <div class="mb-4">
            <p class="text-sm font-medium text-foreground">{{ 'resources:history.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'resources:history.hint' | translate: { count: days() } }}</p>
          </div>
          <div class="space-y-5">
            @for (series of series(); track series.environment; let index = $index) {
              <ds-growth-line [series]="series" [peak]="peak()" [tone]="tones[index % tones.length]" />
            }
          </div>
        </div>
      }
    </div>
  `,
  host: { class: 'block' },
})
export class StorageHistory {
  private readonly usage = inject(ProjectUsage);

  readonly projectId = input.required<string>();

  protected readonly history = this.usage.history(this.projectId);
  protected readonly minimumDays = MINIMUM_DAYS;
  protected readonly tones = TONES;

  private readonly points = computed(() => this.history.data()?.points ?? []);

  protected readonly series = computed(() => StorageGrowth.group(this.points()));
  protected readonly days = computed(() => new Set(this.points().map(point => point.day)).size);
  protected readonly peak = computed(() =>
    Math.max(...this.series().flatMap(series => series.points.map(point => point.bytes)), 1),
  );
}
