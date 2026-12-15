import { Service, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { Translations } from '../i18n/translations';
import { FailureTexts } from './failure-texts';
import type { FailureText } from './failure.model';

/** The one way a failed action is told: what failed as the title, the error worded below it. */
@Service()
export class FailureToast {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  /** `fallbackKey` words an error that brings no wording of its own. */
  show(titleKey: string, error: unknown, fallbackKey?: string): void {
    const fallback = fallbackKey ? this.translations.translate(fallbackKey) : undefined;
    this.showText(titleKey, this.failures.ofError(error, fallback));
  }

  /** For a failure already worded, such as a job's; without one the generic server failure is told. */
  showText(titleKey: string, failure: FailureText | undefined): void {
    const message = failure?.message ?? this.translations.translate('errors:server_failure');
    toast.error(this.translations.translate(titleKey), { description: message });
  }
}
