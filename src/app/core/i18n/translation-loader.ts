import type { BackendModule, ReadCallback } from 'i18next';
import { TRANSLATIONS_PATH } from './i18n.constants';

export class TranslationLoader implements BackendModule {
  static readonly type = 'backend';
  readonly type = 'backend';

  init(): void {
    return;
  }

  read(language: string, namespace: string, callback: ReadCallback): void {
    fetch(`${TRANSLATIONS_PATH}/${language}/panel/${namespace}.json`)
      .then(response => response.ok ? response.json() : {})
      .then(texts => callback(null, texts))
      .catch((error: unknown) => callback(error instanceof Error ? error : new Error(String(error)), false));
  }
}
