import { Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { MeterTone } from '@shared/ui/meter-tone';

@Component({
  selector: 'ds-usage-meter',
  imports: [NgIcon],
  template: `
    <div class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <ng-icon [name]="icon()" size="0.875rem" />
      <span>{{ label() }}</span>
      @if (percent() !== null) {
        <span class="ml-auto font-medium tabular-nums text-foreground">{{ rounded() }}%</span>
      }
    </div>
    <div class="h-1.5 overflow-hidden rounded-full bg-muted">
      <div class="h-full rounded-full" [class]="tone()" [style.width.%]="width()"></div>
    </div>
    @if (detail()) {
      <p class="text-[11px] tabular-nums text-muted-foreground">{{ detail() }}</p>
    }
  `,
  host: { class: 'block space-y-1.5' },
})
export class UsageMeter {
  /** An icon the page provides. */
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly percent = input.required<number | null>();
  readonly detail = input.required<string | null>();

  protected readonly rounded = computed(() => Math.round(this.percent() ?? 0));
  protected readonly width = computed(() => Math.min(this.percent() ?? 0, 100));
  protected readonly tone = computed(() => MeterTone.of(this.percent() ?? 0));
}
