import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCloud, lucideHardDrive, lucideLock, lucideServer } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import type { BackupWhere } from '../domain/backup.model';
import { PLACE_ICONS } from '../domain/constants';

@Component({
  selector: 'ds-backup-place',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCloud, lucideHardDrive, lucideLock, lucideServer })],
  template: `
    <ng-icon [name]="icons[place()]" size="0.875rem" class="shrink-0 text-muted-foreground" />
    {{ 'backups:places.' + place() | translate }}
  `,
  host: {
    class: 'inline-flex items-center gap-1 whitespace-nowrap',
    '[class]': 'textClass()',
    '[title]': 'hint()',
  },
})
export class BackupPlace {
  private readonly translations = inject(Translations);

  readonly place = input.required<BackupWhere>();
  readonly textClass = input('text-xs text-foreground dark:text-zinc-300');

  protected readonly icons = PLACE_ICONS;
  protected readonly hint = computed(() => this.translations.translate(`backups:places.hint.${this.place()}`));
}
