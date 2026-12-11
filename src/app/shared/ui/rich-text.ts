import { Directive, computed, inject, input } from '@angular/core';
import { Translations } from '@core/i18n/translations';

/**
 * Fills its element with a text whose `<strong>` and `<code>` tags are kept. The values come from
 * the server and the agent: they are escaped before the tags are read, so markup in them never runs.
 */
@Directive({
  selector: '[dsRichText]',
  host: { '[innerHTML]': 'html()' },
})
export class RichText {
  private readonly translations = inject(Translations);

  readonly key = input.required<string>({ alias: 'dsRichText' });
  readonly values = input<Record<string, string | number>>({});

  protected readonly html = computed(() =>
    this.translations.translate(this.key(), { ...this.values(), interpolation: { escapeValue: true } }),
  );
}
