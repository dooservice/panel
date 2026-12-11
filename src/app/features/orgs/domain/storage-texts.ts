import { Service, inject } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import type { BackupLocation } from './storage.model';

@Service()
export class StorageTexts {
  private readonly translations = inject(Translations);

  /** The own bucket has no position. */
  placeName(place: BackupLocation): string {
    if (place.position === 1) {
      return this.translations.translate('orgs:backupStorage.primary');
    }
    return place.position
      ? this.translations.translate('orgs:backupStorage.location', { position: place.position })
      : this.translations.translate('orgs:backupStorage.ownBucket');
  }
}
