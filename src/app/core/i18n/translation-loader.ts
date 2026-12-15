import type { BackendModule, ReadCallback, ResourceKey } from 'i18next';
import { TRANSLATIONS_PATH } from './i18n.constants';

type LanguageTexts = Record<string, ResourceKey>;

/** Each language's texts come in one file, keyed by namespace, read once however many namespaces ask. */
export class TranslationLoader implements BackendModule {
  static readonly type = 'backend';
  readonly type = 'backend';
  private readonly languages = new Map<string, Promise<LanguageTexts>>();

  init(): void {
    return;
  }

  read(language: string, namespace: string, callback: ReadCallback): void {
    this.textsOf(language)
      .then(texts => callback(null, texts[namespace] ?? {}))
      .catch((error: unknown) => callback(error instanceof Error ? error : new Error(String(error)), false));
  }

  private textsOf(language: string): Promise<LanguageTexts> {
    let texts = this.languages.get(language);
    if (!texts) {
      texts = fetch(`${TRANSLATIONS_PATH}/${language}/panel.json`)
        .then(response => (response.ok ? response.json() as Promise<LanguageTexts> : {}));
      this.languages.set(language, texts);
    }
    return texts;
  }
}
