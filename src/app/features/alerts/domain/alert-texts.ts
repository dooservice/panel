import { Service, inject } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import type { Alert } from './alert.model';

@Service()
export class AlertTexts {
  private readonly translations = inject(Translations);

  /** What happened, or that it was resolved. */
  summary(alert: Alert): string {
    const what = this.translations.translate(`alerts:kind.${alert.kind}`, { defaultValue: alert.kind });
    return alert.state === 'resolved' ? this.translations.translate('alerts:recovered', { what }) : what;
  }

  /** The figures the API sends as JSON, worded for the alert's kind; any other detail as it came. */
  detail(alert: Alert): string {
    const figures = this.figuresOf(alert.detail);
    if (figures === null) {
      return alert.detail;
    }
    const worded = { ...figures };
    if (typeof figures['state'] === 'string') {
      worded['state'] = this.translations.translate(`alerts:states.${figures['state']}`, { defaultValue: figures['state'] });
    }
    if (typeof figures['reason'] === 'string') {
      worded['reason'] = this.translations.translate(`alerts:reasons.${figures['reason']}`, { defaultValue: figures['reason'] });
    }
    return this.translations.translate(`alerts:details.${alert.kind}`, { ...worded, defaultValue: alert.detail });
  }

  private figuresOf(detail: string): Record<string, unknown> | null {
    try {
      const parsed: unknown = JSON.parse(detail);
      return typeof parsed === 'object' && parsed !== null ? parsed as Record<string, unknown> : null;
    } catch {
      return null;
    }
  }
}
