import { Component, computed, inject, input } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { StatusDot, type StatusTone } from '@shared/ui/status-dot';
import { BackupFacts } from '../domain/backup-facts';
import type { Backup, RestoreCheck } from '../domain/backup.model';
import { PLACES, STATUS_TONES } from '../domain/constants';
import { DayFormats } from '../domain/day-formats';
import { BackupPlace } from './backup-place';
import { SummaryFact } from './summary-fact';

@Component({
  selector: 'ds-backups-summary',
  imports: [TranslatePipe, StatusDot, BackupPlace, ByteSizePipe, SummaryFact],
  template: `
    <ds-summary-fact [label]="'backups:summary.newest' | translate">
      @if (backups()[0]; as newest) {
        <ds-status-dot [tone]="tones[newest.status]" [label]="'backups:statuses.' + newest.status | translate" />
        <p class="text-muted-foreground">
          {{ newestDate() }}@if (newest.size_bytes > 0) { · {{ newest.size_bytes | byteSize }}}
        </p>
      } @else {
        <p class="text-muted-foreground">—</p>
      }
    </ds-summary-fact>
    <ds-summary-fact [label]="'backups:places.title' | translate" [hint]="'backups:summary.offsiteHint' | translate">
      @for (row of places(); track row.place) {
        <div class="flex items-center justify-between gap-3">
          <ds-backup-place [place]="row.place" textClass="text-sm text-foreground dark:text-zinc-300" />
          <span [class]="row.missing ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'">{{ row.text }}</span>
        </div>
      }
    </ds-summary-fact>
    <ds-summary-fact [label]="'backups:summary.check' | translate" [hint]="'backups:summary.checkHint' | translate">
      <ds-status-dot [tone]="checkTone()" [label]="checkLabel()" />
      @if (check(); as check) {
        @if (check.ok) {
          <p class="text-muted-foreground">{{ 'backups:summary.counted' | translate: { tables: check.tables, users: check.users } }}</p>
        } @else {
          @if (check.reason) {
            <p class="text-muted-foreground">{{ 'backups:summary.reasons.' + check.reason | translate }}</p>
          }
          <p class="text-muted-foreground">{{ next() }}</p>
        }
      } @else {
        <p class="text-muted-foreground">{{ next() }}</p>
      }
    </ds-summary-fact>
  `,
  host: {
    class: 'grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3 dark:border-zinc-700 dark:bg-zinc-700',
  },
})
export class BackupsSummary {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly backups = input.required<Backup[]>();
  readonly check = input.required<RestoreCheck | null>();
  readonly timezone = input.required<string>();

  protected readonly tones = STATUS_TONES;
  protected readonly newestDate = computed(() => {
    const newest = this.backups()[0];
    return newest ? this.dates.inTimeZone(newest.created_at, this.timezone()) : '';
  });
  protected readonly places = computed(() => PLACES.map(place => {
    const stored = BackupFacts.lastStoredAt(this.backups(), place);
    const missing = !stored && place !== 'server';
    const text = stored ? this.shortDay(stored) : missing ? this.translations.translate('backups:summary.pending') : '—';
    return { place, missing, text };
  }));
  protected readonly next = computed(() => this.translations.translate('backups:summary.next', {
    date: this.shortDay(BackupFacts.nextSunday(this.check()?.checked_at ?? null)),
  }));
  protected readonly checkTone = computed<StatusTone>(() => {
    const check = this.check();
    if (!check || check.skipped) {
      return 'idle';
    }
    return check.ok ? 'good' : 'bad';
  });
  protected readonly checkLabel = computed(() => {
    const check = this.check();
    if (!check) {
      return this.translations.translate('backups:summary.noCheck');
    }
    const outcome = check.skipped ? 'summary.skipped' : check.ok ? 'summary.passed' : 'summary.failed';
    return `${this.translations.translate(`backups:${outcome}`)} · ${this.shortDay(check.checked_at)}`;
  });

  private shortDay(when: string | Date): string {
    return DayFormats.shortDay(when, this.translations.language(), this.timezone());
  }
}
