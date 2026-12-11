import { Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideRotateCcw } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { BackupFacts } from '../domain/backup-facts';
import type { Backup } from '../domain/backup.model';
import { DayFormats } from '../domain/day-formats';
import { BackupPlace } from './backup-place';

/** Open while `backup` is set. */
@Component({
  selector: 'ds-backup-detail-dialog',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle,
    BackupPlace, ByteSizePipe,
  ],
  viewProviders: [provideIcons({ lucideDownload, lucideRotateCcw })],
  template: `
    <ds-dialog [open]="backup() !== null" (closed)="closed.emit()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-lg">
        @if (backup(); as backup) {
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ title() }}</h2>
          </div>
          <div dsDialogBody class="space-y-5 text-sm">
            <dl class="space-y-2">
              <div class="flex justify-between gap-4">
                <dt class="text-muted-foreground">{{ 'backups:type' | translate }}</dt>
                <dd class="text-right">
                  {{ 'backups:sources.' + backup.source | translate }} · {{ 'backups:backupTypes.' + backup.backup_type | translate }}
                </dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-muted-foreground">{{ 'backups:size' | translate }}</dt>
                <dd class="text-right">{{ backup.size_bytes | byteSize }}</dd>
              </div>
              @if (fingerprint()) {
                <div class="flex justify-between gap-4">
                  <dt class="text-muted-foreground">{{ 'backups:detail.fingerprint' | translate }}</dt>
                  <dd class="text-right">{{ fingerprint() }}</dd>
                </div>
              }
              <div class="flex justify-between gap-4">
                <dt class="text-muted-foreground">{{ 'backups:status' | translate }}</dt>
                <dd class="text-right">{{ 'backups:statuses.' + backup.status | translate }}</dd>
              </div>
            </dl>
            <div class="space-y-2">
              <p class="text-xs font-medium text-muted-foreground">{{ 'backups:places.title' | translate }}</p>
              <dl class="space-y-2">
                @for (row of places(); track row.place) {
                  <div class="flex justify-between gap-4">
                    <dt><ds-backup-place [place]="row.place" textClass="dark:text-zinc-300 text-sm text-muted-foreground" /></dt>
                    <dd class="text-right">{{ row.text }}</dd>
                  </div>
                } @empty {
                  <p class="text-muted-foreground">—</p>
                }
              </dl>
            </div>
            @if (kept(); as kept) {
              <dl>
                <div class="flex justify-between gap-4">
                  <dt class="text-muted-foreground">{{ 'backups:kept.title' | translate }}</dt>
                  <dd class="text-right">{{ kept }}</dd>
                </div>
              </dl>
            }
          </div>
          @if (backup.status === 'completed') {
            <div dsDialogFooter>
              @if (canDownload() && backup.storage_type === 's3') {
                <button dsButton variant="outline" type="button" (click)="download.emit(backup)">
                  <ng-icon name="lucideDownload" size="1rem" />
                  {{ 'backups:download' | translate }}
                </button>
              }
              @if (canRestore()) {
                <button dsButton type="button" (click)="restore.emit(backup)">
                  <ng-icon name="lucideRotateCcw" size="1rem" />
                  {{ 'backups:restore' | translate }}
                </button>
              }
            </div>
          }
        }
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class BackupDetailDialog {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly backup = input.required<Backup | null>();
  /** Needed to place a manual backup among the kept ones. */
  readonly all = input.required<Backup[]>();
  readonly production = input.required<boolean>();
  readonly timezone = input.required<string>();
  readonly canRestore = input.required<boolean>();
  readonly canDownload = input.required<boolean>();
  readonly restore = output<Backup>();
  readonly download = output<Backup>();
  readonly closed = output();

  protected readonly title = computed(() => {
    const backup = this.backup();
    return backup ? this.translations.translate('backups:detail.title', { date: this.dateTime(backup.created_at) }) : '';
  });
  protected readonly fingerprint = computed(() => {
    const sha = this.backup()?.sha256;
    return sha ? `SHA-256 · ${sha.slice(0, 4)}…${sha.slice(-4)}` : '';
  });
  protected readonly places = computed(() => {
    const backup = this.backup();
    return backup ? BackupFacts.placesOf(backup).map(place => {
      const copy = backup.copies?.find(entry => entry.place === place);
      const text = place === 'vault' && copy?.locked_until && copy.expires_on
        ? this.translations.translate('backups:detail.vaultDates', { locked: this.day(copy.locked_until), expires: this.day(copy.expires_on) })
        : this.translations.translate('backups:detail.available');
      return { place, text };
    }) : [];
  });
  protected readonly kept = computed(() => {
    const backup = this.backup();
    const kept = backup ? BackupFacts.keptBy(backup, this.all(), this.production()) : null;
    if (!kept) {
      return '';
    }
    const date = kept.values?.['date'];
    return this.translations.translate(`backups:${kept.key}`, { ...kept.values, date: date ? this.dateTime(String(date)) : '' });
  });

  private dateTime(when: string): string {
    return this.dates.inTimeZone(when, this.timezone());
  }

  private day(when: string): string {
    return DayFormats.day(when, this.translations.language(), this.timezone());
  }
}
