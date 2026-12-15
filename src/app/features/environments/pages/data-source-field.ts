import { Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { SegmentedChoice } from '@shared/ui/segmented-choice';
import { Backups } from '../data/backups';
import { ProjectServers } from '../data/project-servers';
import { CLONE_CAPABILITY } from '../domain/constants';
import type { Environment } from '../domain/environment.model';
import type { DataChoice, DataSource } from '../domain/wizard.model';
import { BackupPicker } from '../ui/backup-picker';

@Component({
  selector: 'ds-data-source-field',
  imports: [TranslatePipe, BackupPicker, SegmentedChoice],
  template: `
    <p class="text-sm font-medium text-foreground">{{ 'environments:dataSource.title' | translate }}</p>
    <ds-segmented-choice [options]="options()" [value]="value().source" (choose)="choose($event)" />
    @if (value().source === 'backup' && env(); as env) {
      <ds-backup-picker
        [backups]="usable()"
        [timezone]="env.config.timezone"
        [value]="value().backupId"
        (choose)="valueChange.emit({ source: 'backup', backupId: $event })"
      />
    } @else {
      <p class="text-xs text-muted-foreground">
        {{ 'environments:dataSource.' + value().source + 'Hint' | translate: nameValues() }}
        @if (hint()) {
          <span class="block">{{ hint() }}</span>
        }
      </p>
    }
  `,
  host: { class: 'block space-y-2' },
})
export class DataSourceField {
  private readonly translations = inject(Translations);

  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();
  readonly sources = input.required<DataSource[]>();
  readonly value = input.required<DataChoice>();
  readonly valueChange = output<DataChoice>();

  private readonly capable = inject(ProjectServers).can(this.projectId, CLONE_CAPABILITY);
  private readonly listed = inject(Backups).list(this.projectId, () => this.env()?.id ?? '');
  protected readonly usable = computed(() => (this.listed.data()?.backups ?? [])
    .filter(backup => backup.status === 'completed' && backup.backup_type === 'full'));
  protected readonly nameValues = computed(() => ({ name: this.env()?.name ?? '' }));
  protected readonly options = computed(() => this.sources().map(source => {
    const unavailable = this.unavailable(source);
    return {
      value: source,
      label: this.translations.translate(`environments:dataSource.${source}`),
      disabled: unavailable !== '',
      hint: unavailable || undefined,
    };
  }));
  protected readonly hint = computed(() => (this.sources().includes('backup') ? this.unavailable('backup') : ''));

  protected choose(source: string): void {
    const chosen = this.sources().find(candidate => candidate === source) ?? 'blank';
    this.valueChange.emit({ source: chosen, backupId: chosen === 'backup' ? this.usable()[0]?.id ?? '' : '' });
  }

  private unavailable(source: DataSource): string {
    if (source === 'blank') {
      return '';
    }
    if (this.env() === null) {
      return this.translations.translate('environments:dataSource.noProduction');
    }
    if (source === 'backup' && !this.capable()) {
      return this.translations.translate('environments:dataSource.serverCannot');
    }
    if (source === 'backup' && this.usable().length === 0) {
      return this.translations.translate('environments:dataSource.noBackups');
    }
    return '';
  }
}
