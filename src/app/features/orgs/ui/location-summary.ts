import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCloud } from '@ng-icons/lucide';
import type { PanelLink } from '@app/extension.model';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import type { BackupLocation, Retention } from '../domain/storage.model';
import { StorageTexts } from '../domain/storage-texts';
import { LocalDateTimePipe } from './local-date-time-pipe';
import { LocationFact } from './location-fact';
import { StorageRoom } from './storage-room';

@Component({
  selector: 'ds-location-summary',
  imports: [RouterLink, NgIcon, TranslatePipe, Badge, LocalDateTimePipe, LocationFact, StorageRoom],
  viewProviders: [provideIcons({ lucideCloud })],
  template: `
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="flex items-center gap-2 text-sm font-medium">
          <ng-icon name="lucideCloud" size="1rem" class="shrink-0" />
          {{ title() }}
        </p>
        <p class="mt-1 truncate text-xs text-muted-foreground">{{ areaKey() | translate }}</p>
      </div>
      <ds-badge [variant]="location().active ? 'success' : 'muted'">{{ 'orgs:backupStorage.state.' + state() | translate }}</ds-badge>
    </div>

    @if (location().active) {
      <ds-storage-room [location]="location()" [limitGb]="limitGb()" />
      <dl class="space-y-2 text-xs">
        <div dsLocationFact [label]="'orgs:backupStorage.keeps' | translate">{{ windows() }}</div>
        <div dsLocationFact [label]="'orgs:backupStorage.lastCopy' | translate">
          @if (location().last_copy_at; as lastCopy) {
            {{ lastCopy | localDateTime }}
          } @else {
            —
          }
        </div>
      </dl>
    } @else {
      <div class="space-y-2 text-xs">
        <p>{{ 'orgs:backupStorage.why.' + state() | translate }}</p>
        @if (offer(); as offer) {
          <a [routerLink]="offer.link" class="font-medium text-primary hover:underline">{{ offer.label | translate }}</a>
        }
      </div>
    }
  `,
  host: {
    class: 'flex flex-col gap-4 p-5',
    '[class]': "location().active ? '' : 'bg-muted/30 text-muted-foreground'",
  },
})
export class LocationSummary {
  private readonly translations = inject(Translations);
  private readonly texts = inject(StorageTexts);

  readonly location = input.required<BackupLocation>();
  readonly limitGb = input.required<number | null>();
  readonly offer = input<PanelLink | null>(null);
  readonly retention = input.required<Retention>();

  protected readonly windows = computed(() => {
    const { daily, weekly, monthly } = this.retention();
    return this.translations.translate('orgs:backupStorage.windows', { daily, weekly, monthly });
  });
  protected readonly state = computed(() => (this.location().active ? 'active' : 'notBought'));
  protected readonly areaKey = computed(() => `orgs:backupStorage.area.${this.location().area || 'none'}`);
  protected readonly title = computed(() => this.texts.placeName(this.location()));
}
