import { Component, computed, inject, input, output, signal } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureToast } from '@core/http/failure-toast';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { RichText } from '@shared/ui/rich-text';
import { TypeToConfirm } from '@shared/ui/type-to-confirm';
import { Backups } from '../data/backups';
import { BackupFacts } from '../domain/backup-facts';
import type { Backup, BackupOrigin, RestoreBackupRequest } from '../domain/backup.model';
import { ORIGINS } from '../domain/constants';
import type { Environment } from '../domain/environment.model';

/** Open while `backup` is set. */
@Component({
  selector: 'ds-restore-backup-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, RichText,
    TypeToConfirm,
  ],
  template: `
    <ds-dialog [open]="backup() !== null" (closed)="close()">
      <ds-dialog-content *brnDialogContent>
        @if (backup(); as backup) {
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ 'backups:restoreDialog.title' | translate }}</h2>
            <p dsDialogDescription dsRichText="backups:restoreDialog.description" [values]="descriptionValues()"></p>
            @if (origins()) {
              <fieldset class="space-y-1.5 pt-2">
                <legend class="pb-1 text-xs font-medium text-muted-foreground">{{ 'backups:restoreDialog.origin' | translate }}</legend>
                @for (option of options(); track option.origin) {
                  <label
                    class="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm dark:border-zinc-700"
                    [class]="option.available ? 'cursor-pointer' : 'opacity-50'"
                  >
                    <span class="flex items-center gap-2">
                      <input
                        type="radio"
                        name="origin"
                        [disabled]="!option.available"
                        [checked]="chosen() === option.origin"
                        (change)="origin.set(option.origin)"
                      />
                      {{ 'backups:places.' + option.origin | translate }}
                    </span>
                    <span class="text-xs text-muted-foreground">{{ option.note }}</span>
                  </label>
                }
              </fieldset>
            }
            @if (production()) {
              <ds-type-to-confirm [name]="env().name" (confirmedChange)="typed.set($event)" />
            }
          </div>
          <div dsDialogFooter class="gap-2">
            <button dsButton variant="outline" type="button" (click)="close()">{{ 'common:cancel' | translate }}</button>
            <button
              dsButton
              variant="destructive"
              type="button"
              [loading]="restoring.isPending()"
              [disabled]="(production() && !typed()) || (origins() && !chosen())"
              (click)="restore(backup)"
            >
              {{ 'backups:restore' | translate }}
            </button>
          </div>
        }
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class RestoreBackupDialog {
  private readonly translations = inject(Translations);
  private readonly failureToast = inject(FailureToast);
  private readonly sizes = inject(ByteSizes);
  private readonly dates = inject(DateFormats);

  readonly backup = input.required<Backup | null>();
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();
  /** Whether the server can restore from a chosen place. */
  readonly origins = input.required<boolean>();
  readonly closed = output();

  protected readonly restoring = inject(Backups).restore(this.projectId);
  protected readonly typed = signal(false);
  protected readonly origin = signal<BackupOrigin>('');
  protected readonly production = computed(() => this.env().mode === 'production');
  private readonly held = computed(() => {
    const backup = this.backup();
    return backup ? BackupFacts.placesOf(backup).map(place => (place === 'own' ? 'primary' : place)) : [];
  });
  protected readonly chosen = computed(() => this.origin() || ORIGINS.find(option => this.held().includes(option)) || '');
  protected readonly options = computed(() => ORIGINS.map(origin => {
    const available = this.held().includes(origin);
    return { origin, available, note: this.noteFor(origin, available) };
  }));
  protected readonly descriptionValues = computed(() => {
    const backup = this.backup();
    return { name: this.env().name, date: backup ? this.dates.inTimeZone(backup.created_at, this.env().config.timezone) : '' };
  });

  protected restore(backup: Backup): void {
    const request: RestoreBackupRequest = { backupId: backup.id, envId: this.env().id, origin: this.origins() ? this.chosen() : '' };
    this.restoring.mutate(request, {
      onSuccess: () => {
        this.close();
        toast(this.translations.translate('backups:restoreDialog.started'));
      },
      onError: error => this.failureToast.show('backups:restoreDialog.failed', error),
    });
  }

  protected close(): void {
    this.typed.set(false);
    this.origin.set('');
    this.closed.emit();
  }

  private noteFor(origin: BackupOrigin, available: boolean): string {
    if (!available) {
      return this.translations.translate('backups:restoreDialog.notHere');
    }
    if (origin === 'server') {
      return this.translations.translate('backups:restoreDialog.immediate');
    }
    return this.translations.translate('backups:restoreDialog.download', { size: this.sizes.bytes(this.backup()?.size_bytes ?? 0) });
  }
}
