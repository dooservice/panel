import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideDatabase, lucideFolder, lucideHardDrive } from '@ng-icons/lucide';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { StoragePart } from '../domain/resources.model';

@Component({
  selector: 'ds-storage-card',
  imports: [NgIcon, TranslatePipe, ByteSizePipe],
  viewProviders: [provideIcons({ lucideArchive, lucideDatabase, lucideFolder, lucideHardDrive })],
  template: `
    <div class="card">
      <div class="space-y-4 p-5">
        <div class="flex flex-wrap items-baseline justify-between gap-3">
          @if (usage(); as usage) {
            <p class="text-sm font-medium text-foreground">{{ 'resources:disk.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'resources:disk.usage' | translate: usage }}</p>
          } @else {
            <p class="text-sm font-medium text-foreground">{{ 'resources:storage.title' | translate }}</p>
            <p class="font-serif text-2xl tabular-nums text-foreground">{{ storedGb() | byteSize: 'gigabytes' }}</p>
          }
        </div>

        <div class="flex h-2 overflow-hidden rounded-full bg-muted">
          @for (part of parts(); track part.key) {
            <span [class]="part.tone" [style.width.%]="part.percent"></span>
          }
        </div>

        <dl class="space-y-2">
          @for (part of parts(); track part.key) {
            <div class="flex items-center gap-2 text-sm">
              <span class="h-2 w-2 shrink-0 rounded-full" [class]="part.tone"></span>
              <dt class="flex items-center gap-1.5 text-muted-foreground">
                <ng-icon [name]="part.icon" size="0.875rem" />{{ 'resources:disk.' + part.key | translate }}
              </dt>
              <dd class="ml-auto tabular-nums text-foreground">{{ part.gb | byteSize: 'gigabytes' }}</dd>
            </div>
          }
        </dl>

        <p class="border-t border-border pt-3 text-xs text-muted-foreground">{{ 'resources:storage.freshness' | translate }}</p>
      </div>
    </div>
  `,
})
export class StorageCard {
  private readonly sizes = inject(ByteSizes);

  readonly databaseGb = input.required<number>();
  readonly filestoreGb = input.required<number>();
  readonly backupGb = input.required<number>();
  readonly usedGb = input<number | null>();
  readonly totalGb = input<number | null>();

  protected readonly storedGb = computed(() => this.databaseGb() + this.filestoreGb() + this.backupGb());
  private readonly disk = computed(() => {
    const usedGb = this.usedGb();
    const totalGb = this.totalGb();
    return usedGb != null && totalGb ? { usedGb, totalGb } : null;
  });
  protected readonly usage = computed(() => {
    const disk = this.disk();
    return disk && {
      used: this.sizes.gigabytes(disk.usedGb, 1),
      total: this.sizes.gigabytes(disk.totalGb, 1),
      free: this.sizes.gigabytes(Math.max(0, disk.totalGb - disk.usedGb), 1),
    };
  });
  protected readonly parts = computed(() => {
    const disk = this.disk();
    const wholeGb = disk?.totalGb ?? this.storedGb();
    const parts: Omit<StoragePart, 'percent'>[] = [
      { key: 'database', icon: 'lucideDatabase', gb: this.databaseGb(), tone: 'bg-brand-teal' },
      { key: 'filestore', icon: 'lucideFolder', gb: this.filestoreGb(), tone: 'bg-brand-orange' },
      { key: 'backups', icon: 'lucideArchive', gb: this.backupGb(), tone: 'bg-violet-500' },
    ];
    if (disk) {
      parts.push({
        key: 'system', icon: 'lucideHardDrive', gb: Math.max(0, disk.usedGb - this.storedGb()), tone: 'bg-muted-foreground',
      });
    }
    return parts.map(part => ({ ...part, percent: wholeGb > 0 ? (part.gb / wholeGb) * 100 : 0 }));
  });
}
