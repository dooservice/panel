import { Component, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { ServerUsage } from '../data/server-usage';
import { ProjectStorageBreakdown } from '../ui/project-storage-breakdown';
import { StorageCard } from '../ui/storage-card';

@Component({
  selector: 'ds-server-storage',
  imports: [TranslatePipe, ContentSkeleton, ProjectStorageBreakdown, StorageCard],
  template: `
    @if (storage.isPending()) {
      <ds-content-skeleton />
    } @else if (storage.isError()) {
      <div class="card">
        <div class="p-5"><p class="text-sm text-red-600 dark:text-red-400">{{ 'resources:unreachable' | translate }}</p></div>
      </div>
    } @else if (storage.data(); as data) {
      <div class="grid gap-4">
        <ds-storage-card
          [databaseGb]="data.database_gb"
          [filestoreGb]="data.filestore_gb"
          [backupGb]="data.backup_gb"
          [usedGb]="usedGb()"
          [totalGb]="totalGb()"
        />
        <div class="card">
          <div class="p-5">
            <p class="mb-1 text-sm font-medium text-foreground">{{ 'resources:accounted.title' | translate }}</p>
            <p class="mb-4 text-xs text-muted-foreground">{{ 'resources:accounted.hint' | translate }}</p>
            @if (data.projects.length === 0) {
              <p class="py-6 text-center text-sm text-muted-foreground">{{ 'resources:empty' | translate }}</p>
            } @else {
              <ds-project-storage-breakdown [projects]="data.projects" [totalGb]="data.total_gb" />
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class ServerStorage {
  private readonly usage = inject(ServerUsage);

  readonly agentPk = input.required<string>();
  readonly usedGb = input<number | null>();
  readonly totalGb = input<number | null>();

  protected readonly storage = this.usage.storage(this.agentPk);
}
