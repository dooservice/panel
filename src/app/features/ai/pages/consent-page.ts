import { Component, computed, inject, input } from '@angular/core';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { AuthLayout } from '@features/auth';
import { AgentConsent } from '../data/agent-consent';
import { ConsentForm } from './consent-form';

/** The request id comes in the `request` query value. */
@Component({
  selector: 'ds-consent-page',
  imports: [TranslatePipe, AuthLayout, ConsentForm],
  template: `
    @if (consent.isError()) {
      <ds-auth-layout [title]="'ai:consent.goneTitle' | translate">
        <p class="text-sm text-muted-foreground">{{ goneText() }}</p>
      </ds-auth-layout>
    } @else if (consent.data(); as data) {
      <ds-consent-form [requestId]="request()" [request]="data" />
    }
  `,
})
export class ConsentPage {
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);

  readonly request = input('');

  protected readonly consent = inject(AgentConsent).request(this.request);
  protected readonly goneText = computed(() =>
    this.failures.ofError(this.consent.error(), this.translations.translate('ai:consent.gone')).message,
  );
}
