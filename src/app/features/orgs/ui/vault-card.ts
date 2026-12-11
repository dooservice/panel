import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLock } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { Badge } from '@shared/ui/badge';
import type { VaultSummary } from '../domain/storage.model';
import { LocalDateTimePipe } from './local-date-time-pipe';
import { LocationFact } from './location-fact';

/** The immutable copy kept each week with an independent provider. */
@Component({
  selector: 'ds-vault-card',
  imports: [NgIcon, TranslatePipe, Badge, ByteSizePipe, LocalDateTimePipe, LocationFact],
  viewProviders: [provideIcons({ lucideLock })],
  template: `
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="flex items-center gap-2 text-sm font-medium">
          <ng-icon name="lucideLock" size="1rem" class="shrink-0" />
          {{ 'orgs:backupStorage.vault.title' | translate }}
        </p>
        <p class="mt-1 truncate text-xs text-muted-foreground">{{ areaKey() | translate }}</p>
      </div>
      <ds-badge variant="success">{{ 'orgs:backupStorage.state.active' | translate }}</ds-badge>
    </div>

    <p class="flex items-baseline gap-1.5">
      <span class="text-2xl font-semibold tabular-nums">{{ vault().used_bytes | byteSize }}</span>
      <span class="text-sm text-muted-foreground">{{ 'orgs:backupStorage.vault.copies' | translate: { count: vault().copies } }}</span>
    </p>

    <dl class="space-y-2 text-xs">
      <div dsLocationFact [label]="'orgs:backupStorage.keeps' | translate">
        {{ 'orgs:backupStorage.vault.keeps' | translate: { days: vault().kept_days } }}
      </div>
      <div dsLocationFact [label]="'orgs:backupStorage.vault.protection' | translate">
        {{ 'orgs:backupStorage.vault.locked' | translate: { days: vault().locked_days } }}
      </div>
      <div dsLocationFact [label]="'orgs:backupStorage.lastCopy' | translate">
        @if (vault().last_copy_at; as lastCopy) {
          {{ lastCopy | localDateTime }}
        } @else {
          —
        }
      </div>
      <div dsLocationFact [label]="'orgs:backupStorage.vault.next' | translate">{{ nextCopy() }}</div>
    </dl>
  `,
  host: { class: 'flex flex-col gap-4 p-5' },
})
export class VaultCard {
  private readonly translations = inject(Translations);

  readonly vault = input.required<VaultSummary>();

  protected readonly areaKey = computed(() => `orgs:backupStorage.area.${this.vault().area || 'none'}`);
  protected readonly nextCopy = computed(() => {
    const nextOn = this.vault().next_copy_on;
    if (!nextOn) {
      return this.translations.translate('orgs:backupStorage.vault.withNextNightly');
    }
    return new Intl.DateTimeFormat(this.translations.language(), {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${nextOn}T00:00:00Z`));
  });
}
