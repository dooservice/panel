import { Component, computed, inject } from '@angular/core';
import { LegalLinks } from '@core/config/legal-links';
import { Translations } from '@core/i18n/translations';
import { SIGN_UP_LEGAL_TAGS } from '../domain/constants';
import { TaggedText } from '@shared/text/tagged-text';

@Component({
  selector: 'ds-terms-acceptance',
  template: `
    <p class="text-center text-xs text-muted-foreground">
      @for (part of parts(); track $index) {@if (part.url) {<a [href]="part.url" target="_blank" rel="noreferrer" class="underline">{{ part.text }}</a>} @else {<span>{{ part.text }}</span>}}
    </p>
  `,
})
export class TermsAcceptance {
  private readonly translations = inject(Translations);

  protected readonly parts = computed(() => {
    const language = this.translations.language();
    const urls = Object.fromEntries(SIGN_UP_LEGAL_TAGS.map(page => [page, LegalLinks.urlFor(page, language)]));
    return TaggedText.split(this.translations.translate('auth:acceptOnSignUp'), urls);
  });
}
