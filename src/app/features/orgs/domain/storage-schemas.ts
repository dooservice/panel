import { Service, inject } from '@angular/core';
import * as z from 'zod/mini';
import { Translations } from '@core/i18n/translations';

@Service()
export class StorageSchemas {
  private readonly translations = inject(Translations);

  readonly endpoint = z.pipe(
    z.string().check(z.minLength(1, this.says('orgs:backupStorage.endpointRequired'))),
    z.url(this.says('orgs:backupStorage.endpointInvalid')),
  );

  readonly accessKey = this.required('orgs:backupStorage.accessKeyRequired');
  readonly secretKey = this.required('orgs:backupStorage.secretKeyRequired');
  readonly bucket = this.required('orgs:backupStorage.bucketRequired');
  readonly region = this.required('errors:fields.missing');

  private required(key: string) {
    return z.string().check(z.minLength(1, this.says(key)));
  }

  /** The message under `key`, read when the field is validated. */
  private says(key: string): { error: () => string } {
    return { error: () => this.translations.translate(key) };
  }
}
