import { Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideRotateCcw } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { StatusDot } from '@shared/ui/status-dot';
import { BackupFacts } from '../domain/backup-facts';
import type { Backup } from '../domain/backup.model';
import { STATUS_TONES } from '../domain/constants';
import { BackupPlaces } from './backup-places';
import { EnvDateTimePipe } from './env-date-time-pipe';

@Component({
  selector: 'ds-backup-table',
  imports: [NgIcon, TranslatePipe, Button, StatusDot, BackupPlaces, EnvDateTimePipe],
  viewProviders: [provideIcons({ lucideDownload, lucideRotateCcw })],
  template: `
    <table class="w-full min-w-[640px] text-sm">
      <thead class="border-b border-border bg-muted dark:border-zinc-700 dark:bg-zinc-800/50">
        <tr class="text-left text-xs font-medium text-muted-foreground dark:text-zinc-400">
          <th class="px-4 py-2.5 font-medium">{{ 'backups:date' | translate }}</th>
          <th class="px-4 py-2.5 font-medium">{{ 'backups:type' | translate }}</th>
          <th class="px-4 py-2.5 font-medium">{{ 'backups:status' | translate }}</th>
          <th class="px-4 py-2.5 font-medium">{{ 'backups:places.title' | translate }}</th>
          <th class="w-px px-4 py-2.5 font-medium"></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-zinc-100 dark:divide-zinc-700/50">
        @for (row of rows(); track row.backup.id) {
          <tr
            class="cursor-pointer transition-colors"
            [class]="row.backup.status === 'dropped' ? 'opacity-50' : 'hover:bg-muted dark:hover:bg-zinc-800/50'"
            (click)="view.emit(row.backup)"
          >
            <td class="px-4 py-3 align-middle whitespace-nowrap text-foreground dark:text-zinc-200">{{ row.backup.created_at | envDateTime: timezone() }}</td>
            <td class="px-4 py-3 align-middle whitespace-nowrap">{{ row.type }}</td>
            <td class="px-4 py-3 align-middle"><ds-status-dot [tone]="tones[row.backup.status]" [label]="'backups:statuses.' + row.backup.status | translate" /></td>
            <td class="px-4 py-3 align-middle">
              @if (row.usable) {
                <ds-backup-places [places]="row.places" />
              } @else {
                <span class="text-muted-foreground">—</span>
              }
            </td>
            <td class="px-4 py-3 align-middle w-px whitespace-nowrap text-right" (click)="$event.stopPropagation()">
              @if (row.actions) {
                <div class="flex items-center justify-end gap-1.5">
                  @if (canDownload()) {
                    <button
                      dsButton
                      variant="outline"
                      type="button"
                      class="px-2"
                      [disabled]="row.backup.storage_type !== 's3' || downloading()"
                      [title]="(row.backup.storage_type !== 's3' ? 'backups:onlyS3' : 'backups:download') | translate"
                      [attr.aria-label]="'backups:download' | translate"
                      (click)="download.emit(row.backup)"
                    >
                      <ng-icon name="lucideDownload" size="1rem" />
                    </button>
                  }
                  @if (canRestore()) {
                    <button
                      dsButton
                      variant="outline"
                      type="button"
                      class="px-2"
                      [title]="'backups:restore' | translate"
                      [attr.aria-label]="'backups:restore' | translate"
                      (click)="restore.emit(row.backup)"
                    >
                      <ng-icon name="lucideRotateCcw" size="1rem" />
                    </button>
                  }
                </div>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
  host: { class: 'block overflow-x-auto rounded-md border border-border dark:border-zinc-700' },
})
export class BackupTable {
  private readonly translations = inject(Translations);

  readonly backups = input.required<Backup[]>();
  readonly timezone = input.required<string>();
  readonly canDownload = input.required<boolean>();
  readonly canRestore = input.required<boolean>();
  readonly downloading = input.required<boolean>();
  readonly view = output<Backup>();
  readonly download = output<Backup>();
  readonly restore = output<Backup>();

  protected readonly tones = STATUS_TONES;
  protected readonly rows = computed(() => this.backups().map(backup => {
    const usable = backup.status === 'completed';
    const source = this.translations.translate(`backups:sources.${backup.source}`);
    return {
      backup,
      usable,
      actions: usable && backup.source !== 'pre_deploy',
      places: BackupFacts.placesOf(backup),
      type: backup.backup_type === 'database' ? `${source} · ${this.translations.translate('backups:backupTypes.database')}` : source,
    };
  }));
}
