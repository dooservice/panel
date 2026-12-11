import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { GIGABYTE } from '@core/i18n/i18n.constants';
import { MeterTone } from '@shared/ui/meter-tone';
import type { BackupLocation } from '../domain/storage.model';

/** The bar is coloured by how full it is. */
@Component({
  selector: 'ds-storage-room',
  imports: [TranslatePipe, ByteSizePipe],
  template: `
    <p class="flex items-baseline gap-1.5">
      <span class="text-2xl font-semibold tabular-nums">{{ location().used_bytes | byteSize }}</span>
      @if (limitGb() !== null) {
        <span class="text-sm text-muted-foreground">{{ 'orgs:backupStorage.ofLimit' | translate: { limit: limitGb() } }}</span>
      }
    </p>
    <div class="h-1.5 overflow-hidden rounded-full bg-muted">
      @if (limitGb() === null) {
        <div class="h-full w-full rounded-full bg-emerald-500/40"></div>
      } @else {
        <div class="h-full rounded-full" [class]="tone()" [style.width.%]="percent()"></div>
      }
    </div>
    <p class="flex justify-between gap-2 text-xs tabular-nums text-muted-foreground">
      <span>
        @if (limitGb() === null) {
          {{ 'orgs:backupStorage.unlimited' | translate }}
        } @else {
          {{ 'orgs:backupStorage.left' | translate: { left: leftBytes() | byteSize } }}
        }
      </span>
      <span>{{ 'orgs:backupStorage.projectCount' | translate: { count: location().projects.length } }}</span>
    </p>
  `,
  host: { class: 'block space-y-2' },
})
export class StorageRoom {
  readonly location = input.required<BackupLocation>();
  readonly limitGb = input.required<number | null>();

  protected readonly percent = computed(() => {
    const limit = this.limitGb();
    return limit ? Math.min((this.location().used_bytes / GIGABYTE / limit) * 100, 100) : 0;
  });
  protected readonly leftBytes = computed(() => Math.max((this.limitGb() ?? 0) * GIGABYTE - this.location().used_bytes, 0));
  protected readonly tone = computed(() => MeterTone.of(this.percent()));
}
