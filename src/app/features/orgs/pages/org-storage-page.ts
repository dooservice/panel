import { Component, computed, inject } from '@angular/core';
import { STORAGE_OFFER } from '@app/extensions';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { DashboardLayout } from '@features/shell';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { OrgStorage } from '../data/org-storage';
import { PLACES_SHOWN } from '../domain/constants';
import { LocationSummary } from '../ui/location-summary';
import { ProjectStorageTable } from '../ui/project-storage-table';
import { UpcomingLocation } from '../ui/upcoming-location';
import { VaultCard } from '../ui/vault-card';
import { OwnBucketCard } from './own-bucket-card';

@Component({
  selector: 'ds-org-storage-page',
  imports: [
    TranslatePipe, DashboardLayout, ContentSkeleton, LocationSummary, ProjectStorageTable, UpcomingLocation, VaultCard,
    OwnBucketCard,
  ],
  template: `
    @if (organization.current(); as org) {
      <ds-dashboard-layout
        [title]="'orgs:backupStorage.title' | translate"
        [description]="'orgs:backupStorage.subtitle' | translate"
        [breadcrumbs]="[{ label: org.name }, { label: 'orgs:backupStorage.title' | translate }]"
      >
        @if (summary.data(); as storage) {
          <div class="max-w-5xl space-y-8">
            <ds-own-bucket-card [storage]="storage" />

            <section class="space-y-3">
              <div>
                <h2 class="text-base font-semibold">{{ 'orgs:backupStorage.locations' | translate }}</h2>
                <p class="text-sm text-muted-foreground">{{ locationsHint() | translate }}</p>
              </div>
              <div class="card grid divide-y divide-zinc-600/20 md:grid-cols-3 md:divide-x md:divide-y-0">
                @for (location of built(); track location.position) {
                  <ds-location-summary
                    [location]="location"
                    [limitGb]="storage.backup_gb"
                    [offer]="offer()"
                    [retention]="storage.retention"
                  />
                }
                @if (storage.vault; as vault) {
                  <ds-vault-card [vault]="vault" />
                }
                @for (location of upcoming(); track location.position) {
                  <ds-upcoming-location />
                }
              </div>
            </section>

            <ds-project-storage-table [storage]="storage" />
          </div>
        } @else {
          <ds-content-skeleton />
        }
      </ds-dashboard-layout>
    }
  `,
})
export class OrgStoragePage {
  protected readonly organization = inject(ActiveOrganization);

  protected readonly summary = inject(OrgStorage).summary();

  protected readonly offer = computed(() => (this.organization.canManage() ? STORAGE_OFFER : null));
  protected readonly built = computed(() => this.summary.data()?.locations.filter(location => location.available) ?? []);
  protected readonly upcoming = computed(() => {
    const storage = this.summary.data();
    if (!storage) {
      return [];
    }
    const room = Math.max(PLACES_SHOWN - this.built().length - (storage.vault ? 1 : 0), 0);
    return storage.locations.filter(location => !location.available).slice(0, room);
  });
  protected readonly locationsHint = computed(() => {
    const storage = this.summary.data();
    if (!storage?.locations.some(location => location.active)) {
      return 'orgs:backupStorage.noLocations';
    }
    return storage.vault ? 'orgs:backupStorage.locationsWithVault' : 'orgs:backupStorage.locationsHint';
  });
}
