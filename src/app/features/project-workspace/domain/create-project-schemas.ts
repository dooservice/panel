import { Service, inject } from '@angular/core';
import * as z from 'zod/mini';
import { Translations } from '@core/i18n/translations';
import { ProjectNameText } from './project-name-text';

@Service()
export class CreateProjectSchemas {
  private readonly translations = inject(Translations);

  readonly name = z.string().check(
    z.minLength(1, this.says('nameRequired')),
    z.minLength(3, this.says('nameMin')),
    z.maxLength(40, this.says('nameMax')),
    z.refine(ProjectNameText.isWellFormed, this.says('nameFormat')),
  );

  readonly server = this.required('serverRequired');
  readonly version = this.required('versionRequired');
  readonly timezone = this.required('timezoneRequired');
  readonly language = this.required('languageRequired');
  readonly email = z.email(this.says('emailRequired'));
  readonly password = z.string().check(z.minLength(8, this.says('passwordMin')));
  readonly workers = z.number().check(z.gte(1));

  private required(key: string) {
    return z.string().check(z.minLength(1, this.says(key)));
  }

  /** The message under `projects:validation.<key>`, read when the field is validated. */
  private says(key: string): { error: () => string } {
    return { error: () => this.translations.translate(`projects:validation.${key}`) };
  }
}
