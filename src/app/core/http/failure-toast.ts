import { Service, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { Translations } from '../i18n/translations';
import { FailureTexts } from './failure-texts';

/** The one way a failed action is told: what failed as the title, the error worded below it. */
@Service()
export class FailureToast {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  /** `fallbackKey` words an error that brings no wording of its own. */
  show(titleKey: string, error: unknown, fallbackKey?: string): void {
    const fallback = fallbackKey ? this.translations.translate(fallbackKey) : undefined;
    toast.error(this.translations.translate(titleKey), { description: this.failures.ofError(error, fallback).message });
  }
}
