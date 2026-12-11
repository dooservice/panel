import { Pipe, PipeTransform, inject } from '@angular/core';
import type { TOptions } from 'i18next';
import { Translations } from './translations';

@Pipe({ name: 'translate', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly translations = inject(Translations);

  transform(key: string, options?: TOptions): string {
    return this.translations.translate(key, options);
  }
}
