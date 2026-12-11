import { Component, computed, inject, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { Backup } from '../domain/backup.model';
import { SHOWN, WINDOWS } from '../domain/constants';
import { EnvDateTimePipe } from './env-date-time-pipe';

@Component({
  selector: 'ds-backup-picker',
  imports: [TranslatePipe, ByteSizePipe, EnvDateTimePipe],
  template: `
    <div class="flex items-center justify-between text-xs">
      <span class="font-medium text-muted-foreground">{{ 'environments:picker.choose' | translate }}</span>
      @if (backups().length > shown) {
        <button type="button" class="font-medium text-foreground hover:underline" (click)="all.set(!all())">
          {{ all() ? ('environments:picker.fewer' | translate) : ('environments:picker.all' | translate: { count: backups().length }) }}
        </button>
      }
    </div>
    <div
      role="radiogroup"
      class="divide-y divide-border overflow-hidden rounded-md border border-border"
      [class.max-h-64]="all()"
      [class.overflow-y-auto]="all()"
    >
      @for (row of rows(); track row.backup.id) {
        <button
          type="button"
          role="radio"
          class="flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors"
          [class]="row.chosen ? 'bg-brand-teal/10 ring-1 ring-inset ring-brand-teal' : 'bg-card hover:bg-muted'"
          [attr.aria-checked]="row.chosen"
          (click)="choose.emit(row.backup.id)"
        >
          <span
            class="mt-0.5 h-4 w-4 flex-none rounded-full border"
            [class]="row.chosen ? 'border-[5px] border-brand-teal' : 'border-neutral-400'"
          ></span>
          <span class="min-w-0 flex-1">
            <span class="flex items-baseline justify-between gap-2 text-sm">
              <span class="font-medium text-foreground">{{ row.backup.created_at | envDateTime: timezone() }}</span>
              <span class="flex-none tabular-nums text-xs text-muted-foreground">{{ row.backup.size_bytes | byteSize }}</span>
            </span>
            <span class="block truncate text-xs text-muted-foreground">{{ row.tags }}</span>
          </span>
        </button>
      }
    </div>
    <p class="text-xs text-muted-foreground">{{ 'environments:picker.fullOnly' | translate }}</p>
  `,
  host: { class: 'block space-y-1.5' },
})
export class BackupPicker {
  private readonly translations = inject(Translations);

  readonly backups = input.required<Backup[]>();
  readonly timezone = input.required<string>();
  readonly value = input.required<string>();
  readonly choose = output<string>();

  protected readonly shown = SHOWN;
  protected readonly all = signal(false);
  protected readonly rows = computed(() => {
    const backups = this.all() ? this.backups() : this.backups().slice(0, SHOWN);
    return backups.map(backup => ({ backup, chosen: backup.id === this.value(), tags: this.tagsOf(backup).join(' · ') }));
  });

  private tagsOf(backup: Backup): string[] {
    const windows = WINDOWS.filter(window => backup.kept_as?.includes(window));
    const source = backup.source === 'scheduled' && windows.length > 0 ? [] : [this.text(`sources.${backup.source}`)];
    const places = [...new Set((backup.copies ?? []).map(copy => copy.place))];
    return [
      ...source,
      ...windows.map(window => this.text(`kept.${window}`)),
      ...(backup.on_server ? [this.text('places.server')] : []),
      ...places.map(place => this.text(`places.${place}`)),
    ];
  }

  private text(key: string): string {
    return this.translations.translate(`backups:${key}`);
  }
}
