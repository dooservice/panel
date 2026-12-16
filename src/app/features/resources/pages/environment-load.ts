import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { SegmentedChoice } from '@shared/ui/segmented-choice';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { Skeleton } from '@shared/ui/skeleton';
import { ProjectUsage } from '../data/project-usage';
import { LOAD_PERIODS, SLOW_P95_MS } from '../domain/constants';
import type { LoadPeriod, LoadPoint, LoadTileView } from '../domain/resources.model';
import { LoadTile } from '../ui/load-tile';

export interface LoadEnvironment {
  id: string;
  name: string;
}

/** What one environment served and used, hour by hour, or day by day over a year. */
@Component({
  selector: 'ds-environment-load',
  imports: [BrnPopoverContent, BrnSelectValue, TranslatePipe, SegmentedChoice, Select, SelectContent, SelectItem, SelectTrigger, Skeleton, LoadTile],
  template: `
    <div class="card">
      <div class="card-content space-y-4 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="text-sm font-medium text-foreground">{{ 'resources:load.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'resources:load.hint' | translate }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            @if (environments().length > 1) {
              <div class="w-48">
                <ds-select [value]="environmentId()" [itemToString]="nameOf" (valueChange)="chooseEnvironment($event)">
                  <button dsSelectTrigger type="button" [attr.aria-label]="'resources:load.environment' | translate"><span brnSelectValue></span></button>
                  <ds-select-content *brnPopoverContent>
                    @for (environment of environments(); track environment.id) {
                      <ds-select-item [value]="environment.id">{{ environment.name }}</ds-select-item>
                    }
                  </ds-select-content>
                </ds-select>
              </div>
            }
            <ds-segmented-choice class="w-fit" [options]="periods()" [value]="period()" (choose)="choosePeriod($event)" />
          </div>
        </div>

        @if (load.isPending()) {
          <div class="grid grid-cols-2 gap-3 md:grid-cols-5">
            @for (tile of placeholders; track tile) {
              <ds-skeleton class="h-[106px] rounded-md" />
            }
          </div>
        } @else if (points().length === 0) {
          <p class="text-xs text-muted-foreground">{{ 'resources:load.empty' | translate }}</p>
        } @else {
          <div class="grid grid-cols-2 gap-3 md:grid-cols-5">
            @for (tile of tiles(); track tile.labelKey) {
              <ds-load-tile [tile]="tile" />
            }
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class EnvironmentLoad {
  private readonly usage = inject(ProjectUsage);
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly projectId = input.required<string>();
  readonly environments = input.required<LoadEnvironment[]>();

  protected readonly environmentId = linkedSignal(() => this.environments()[0]?.id ?? '');
  protected readonly period = signal<LoadPeriod>('week');
  protected readonly load = this.usage.load(this.projectId, this.environmentId, this.period);
  protected readonly points = computed<LoadPoint[]>(() => this.load.data()?.points ?? []);

  protected readonly periods = computed(() =>
    LOAD_PERIODS.map(value => ({ value, label: this.translations.translate(`resources:load.periods.${value}`) })));

  protected readonly placeholders = [1, 2, 3, 4, 5];
  protected readonly tiles = computed<LoadTileView[]>(() => {
    const points = this.points();
    const requests = points.map(point => point.requests);
    const errors = points.map(point => point.server_errors);
    const p95 = points.map(point => point.p95_ms);
    const memory = points.map(point => point.memory_peak_bytes);
    const cpu = points.map(point => point.cpu_mean);
    const slowest = Math.max(...p95, 0);
    const memoryPeak = Math.max(...memory, 0);
    const limit = this.load.data()?.memory_limit_bytes ?? 0;
    const number = new Intl.NumberFormat(this.translations.language());
    return [
      { labelKey: 'resources:load.requests', value: number.format(this.sum(requests)), values: requests, warning: false },
      { labelKey: 'resources:load.errors', value: number.format(this.sum(errors)), values: errors, warning: this.sum(errors) > 0 },
      { labelKey: 'resources:load.slowest', value: `${number.format(slowest)} ms`, values: p95, warning: slowest > SLOW_P95_MS },
      {
        labelKey: 'resources:load.memory',
        value: this.sizes.bytes(memoryPeak),
        values: memory,
        warning: limit > 0 && memoryPeak > limit * 0.9,
      },
      { labelKey: 'resources:load.cpu', value: `${number.format(Math.round(this.mean(cpu)))} %`, values: cpu, warning: false },
    ];
  });

  protected readonly nameOf = (id: string): string => this.environments().find(environment => environment.id === id)?.name ?? '';

  protected chooseEnvironment(id: string | null | undefined): void {
    if (id) {
      this.environmentId.set(id);
    }
  }

  protected choosePeriod(value: string): void {
    this.period.set(value as LoadPeriod);
  }

  private sum(values: number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }

  private mean(values: number[]): number {
    return values.length ? this.sum(values) / values.length : 0;
  }
}
