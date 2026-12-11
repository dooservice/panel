import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { MeterTone } from '@shared/ui/meter-tone';

@Component({
  selector: 'ds-capacity-bar',
  imports: [TranslatePipe],
  template: `
    <div class="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
      <span class="text-muted-foreground">{{ label() }}</span>
      <span class="tabular-nums text-foreground">
        {{ 'resources:capacity.of' | translate: usage() }}
        <span class="ml-1.5 text-xs text-muted-foreground">{{ 'resources:capacity.freeLeft' | translate: freeLeft() }}</span>
      </span>
    </div>
    <div class="flex h-2 overflow-hidden rounded-full bg-muted">
      <span [class]="tone()" [style.width.%]="mineShare()"></span>
      <span class="opacity-40" [class]="tone()" [style.width.%]="restShare()"></span>
    </div>
  `,
  host: { class: 'block space-y-1.5' },
})
export class CapacityBar {
  readonly label = input.required<string>();
  readonly usedGb = input.required<number>();
  readonly totalGb = input.required<number>();
  readonly mineGb = input(0);

  private readonly percent = computed(() => this.share(this.usedGb()));
  private readonly mine = computed(() => Math.min(this.mineGb(), this.usedGb()));

  protected readonly mineShare = computed(() => this.share(this.mine()));
  protected readonly restShare = computed(() => this.share(this.usedGb() - this.mine()));
  protected readonly usage = computed(() => ({ used: this.usedGb().toFixed(1), total: this.totalGb().toFixed(1) }));
  protected readonly freeLeft = computed(() => ({
    value: Math.max(0, this.totalGb() - this.usedGb()).toFixed(1),
    percent: Math.round(this.percent()),
  }));
  protected readonly tone = computed(() => MeterTone.of(this.percent()));

  private share(value: number): number {
    return this.totalGb() > 0 ? Math.min(100, (value / this.totalGb()) * 100) : 0;
  }
}
