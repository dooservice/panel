import { Service, inject } from '@angular/core';
import { type SchemaPath, validate } from '@angular/forms/signals';
import { Translations } from '@core/i18n/translations';

@Service()
export class PasswordRules {
  private readonly translations = inject(Translations);

  sameAs(confirmation: SchemaPath<string>, password: SchemaPath<string>): void {
    validate(confirmation, ({ value, valueOf }) => value() === valueOf(password)
      ? undefined
      : { kind: 'passwords_differ', message: this.translations.translate('errors:fields.passwords_differ') });
  }
}
