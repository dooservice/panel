import { Service, inject } from '@angular/core';
import * as z from 'zod/mini';
import { Translations } from '../i18n/translations';

@Service()
export class FieldSchemas {
  private readonly translations = inject(Translations);

  readonly email = z.pipe(
    z.string().check(z.trim(), z.maxLength(254, this.says('string_too_long'))),
    z.email(this.says('invalid_email')),
  );

  readonly displayName = z.string().check(
    z.trim(),
    z.minLength(2, this.says('string_too_short')),
    z.maxLength(80, this.says('string_too_long')),
  );

  readonly newPassword = z.string().check(
    z.minLength(8, this.says('string_too_short')),
    z.maxLength(128, this.says('string_too_long')),
  );

  readonly givenPassword = z.string().check(
    z.minLength(1, this.says('missing')),
    z.maxLength(128, this.says('string_too_long')),
  );

  /** The message of a field error code, read when the field is validated. */
  private says(code: string): { error: () => string } {
    return { error: () => this.translations.translate(`errors:fields.${code}`) };
  }
}
