import { Service, signal } from '@angular/core';
import i18next, { type TOptions } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { TEXT_NAMESPACES } from '@app/extensions';
import languages from '@locales/languages.json';
import {
  DEFAULT_NAMESPACE, FALLBACK_LANGUAGE, LANGUAGE_STORAGE_KEY, PANEL_NAMESPACES,
} from './i18n.constants';
import { TranslationLoader } from './translation-loader';

@Service()
export class Translations {
  readonly languages = languages;
  private readonly languageState = signal(FALLBACK_LANGUAGE);
  readonly language = this.languageState.asReadonly();

  async load(): Promise<void> {
    await i18next
      .use(new TranslationLoader())
      .use(LanguageDetector)
      .init({
        ns: [...PANEL_NAMESPACES, ...TEXT_NAMESPACES],
        defaultNS: DEFAULT_NAMESPACE,
        fallbackLng: FALLBACK_LANGUAGE,
        supportedLngs: languages.map(language => language.code),
        interpolation: { escapeValue: false },
        detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'], lookupLocalStorage: LANGUAGE_STORAGE_KEY },
      });
    this.languageState.set(i18next.resolvedLanguage ?? FALLBACK_LANGUAGE);
    i18next.on('languageChanged', language => this.languageState.set(language));
  }

  translate(key: string, options?: TOptions): string {
    this.language();
    return i18next.t(key, options);
  }

  exists(key: string): boolean {
    return i18next.exists(key) && typeof i18next.t(key) === 'string';
  }

  async change(language: string): Promise<void> {
    await i18next.changeLanguage(language);
  }
}
